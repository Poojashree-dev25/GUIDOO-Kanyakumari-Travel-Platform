import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';
import Country from '../models/Country.js';
import State from '../models/State.js';
import District from '../models/District.js';
import Category from '../models/Category.js';
import Destination from '../models/Destination.js';
import User from '../models/User.js';
import Itinerary from '../models/Itinerary.js';
import Guide from '../models/Guide.js';
import Experience from '../models/Experience.js';
import PartnerSubmission from '../models/PartnerSubmission.js';
import Review from '../models/Review.js';
import SafetyResource from '../models/SafetyResource.js';
import {
  countrySeed,
  stateSeed,
  districtSeed,
  categoriesSeed,
  destinationsSeed,
  experiencesSeed,
  safetyResourcesSeed,
  sampleReviewsSeed,
} from '../seeds/kanyakumariSeed.js';
import { slugify, generateTrackingCode } from '../utils/slugify.js';

const newId = () => crypto.randomBytes(12).toString('hex');
const useMongo = () => getDbStatus().connected;

// Seeded in-memory fallback store used ONLY when MongoDB is unreachable in local preview.
const mem = {
  countries: [],
  states: [],
  districts: [],
  categories: [],
  destinations: [],
  users: [],
  itineraries: [],
  guides: [],
  experiences: [],
  partnerSubmissions: [],
  reviews: [],
  safetyResources: [],
};

export async function initializeDataStore() {
  if (useMongo()) {
    await ensureMongoSeeded();
    return;
  }
  const countryId = newId();
  const stateId = newId();
  const districtId = newId();
  mem.countries = [{ _id: countryId, ...countrySeed }];
  mem.states = [{ _id: stateId, ...stateSeed, country: countryId }];
  mem.districts = [{ _id: districtId, ...districtSeed, state: stateId, country: countryId }];
  mem.categories = categoriesSeed.map((c) => ({ _id: newId(), ...c }));
  mem.destinations = destinationsSeed.map((d) => ({
    _id: newId(),
    ...d,
    country: countryId,
    state: stateId,
    district: districtId,
    isPublished: true,
    factsVerifiedStatus: 'partial-verify-locally',
    createdAt: new Date().toISOString(),
  }));
  mem.experiences = experiencesSeed.map((e) => ({ _id: newId(), ...e, approved: true, createdAt: new Date().toISOString() }));
  mem.safetyResources = safetyResourcesSeed.map((s) => ({ _id: newId(), districtSlug: 'kanyakumari', ...s }));
  mem.reviews = sampleReviewsSeed.map((r) => ({ _id: newId(), ...r, createdAt: new Date().toISOString() }));
  mem.guides = []; // No fabricated guides! Verified guides appear only after admin approval.
  mem.partnerSubmissions = [];
  mem.itineraries = [];

  const adminHash = await bcrypt.hash(env.seedAdminPassword, 10);
  mem.users = [
    {
      _id: newId(),
      name: 'GUIDOO Admin',
      email: env.seedAdminEmail.toLowerCase(),
      password: adminHash,
      role: 'admin',
      phone: '',
      preferredStyle: 'balanced',
      savedDestinations: [],
      tripHistory: [],
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function ensureMongoSeeded() {
  const country =
    (await Country.findOne({ slug: countrySeed.slug })) || (await Country.create(countrySeed));
  const state =
    (await State.findOne({ slug: stateSeed.slug })) ||
    (await State.create({ ...stateSeed, country: country._id }));
  const district =
    (await District.findOne({ slug: districtSeed.slug })) ||
    (await District.create({ ...districtSeed, state: state._id, country: country._id }));

  const catMap = new Map();
  for (const cat of categoriesSeed) {
    const doc = (await Category.findOne({ slug: cat.slug })) || (await Category.create(cat));
    catMap.set(cat.slug, doc._id);
  }

  for (const dest of destinationsSeed) {
    const exists = await Destination.findOne({ slug: dest.slug });
    if (!exists) {
      const categoryIds = (dest.categorySlugs || [dest.primaryCategory])
        .map((s) => catMap.get(s))
        .filter(Boolean);
      await Destination.create({
        ...dest,
        country: country._id,
        state: state._id,
        district: district._id,
        categories: categoryIds,
        isPublished: true,
      });
    }
  }

  for (const exp of experiencesSeed) {
    const exists = await Experience.findOne({ slug: exp.slug });
    if (!exists) {
      await Experience.create({ ...exp, districtSlug: district.slug, approved: true });
    }
  }

  const safetyCount = await SafetyResource.countDocuments();
  if (safetyCount === 0) {
    await SafetyResource.insertMany(
      safetyResourcesSeed.map((s) => ({ ...s, districtSlug: district.slug }))
    );
  }

  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0) {
    await Review.insertMany(sampleReviewsSeed);
  }

  const adminExists = await User.findOne({ email: env.seedAdminEmail.toLowerCase() });
  if (!adminExists) {
    await User.create({
      name: 'GUIDOO Admin',
      email: env.seedAdminEmail.toLowerCase(),
      password: env.seedAdminPassword,
      role: 'admin',
    });
  }
}

const sanitizeUser = (u) => {
  if (!u) return null;
  const obj = u.toObject ? u.toObject() : { ...u };
  delete obj.password;
  return obj;
};

// ---------------- Geo & Categories ----------------
export async function listCountries() {
  return useMongo() ? Country.find({ active: true }).lean() : mem.countries;
}
export async function listStates() {
  return useMongo() ? State.find({ active: true }).populate('country', 'name slug').lean() : mem.states;
}
export async function listDistricts() {
  return useMongo()
    ? District.find({ active: true }).populate('state', 'name slug').populate('country', 'name slug').lean()
    : mem.districts;
}
export async function listCategories() {
  return useMongo()
    ? Category.find().sort({ sortOrder: 1 }).lean()
    : [...mem.categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

// ---------------- Destinations ----------------
export async function listDestinations({ category, search, featured, district = 'kanyakumari', includeUnpublished = false } = {}) {
  if (useMongo()) {
    const query = {};
    if (!includeUnpublished) query.isPublished = true;
    if (district) {
      const distDoc = await District.findOne({ slug: district }).lean();
      if (distDoc) query.district = distDoc._id;
    }
    if (featured === 'true' || featured === true) query.featured = true;
    if (category && category !== 'all') {
      const catDoc = await Category.findOne({ slug: category.toLowerCase() }).lean();
      query.$or = [
        { primaryCategory: category.toLowerCase() },
        ...(catDoc ? [{ categories: catDoc._id }] : []),
      ];
    }
    if (search) {
      const rx = new RegExp(search.trim(), 'i');
      query.$and = [
        ...(query.$and || []),
        { $or: [{ name: rx }, { subtitle: rx }, { summary: rx }, { area: rx }, { primaryCategory: rx }] },
      ];
    }
    return Destination.find(query)
      .populate('district', 'name slug')
      .populate('state', 'name slug')
      .populate('country', 'name slug')
      .sort({ featured: -1, name: 1 })
      .lean();
  }

  let items = [...mem.destinations];
  if (!includeUnpublished) items = items.filter((d) => d.isPublished !== false);
  if (featured === 'true' || featured === true) items = items.filter((d) => d.featured);
  if (category && category !== 'all') {
    const cat = category.toLowerCase();
    items = items.filter(
      (d) => d.primaryCategory === cat || (Array.isArray(d.categorySlugs) && d.categorySlugs.includes(cat))
    );
  }
  if (search) {
    const q = search.trim().toLowerCase();
    items = items.filter((d) =>
      [d.name, d.subtitle, d.summary, d.area, d.primaryCategory]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }
  return items.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name));
}

export async function getDestinationBySlug(slug) {
  if (useMongo()) {
    return Destination.findOne({ slug: slug.toLowerCase() })
      .populate('district', 'name slug')
      .populate('state', 'name slug')
      .populate('country', 'name slug')
      .lean();
  }
  return mem.destinations.find((d) => d.slug === slug.toLowerCase()) || null;
}

export async function createDestination(payload) {
  const slug = slugify(payload.slug || payload.name);
  if (useMongo()) {
    const country = await Country.findOne({ slug: 'india' });
    const state = await State.findOne({ slug: 'tamil-nadu' });
    const district = await District.findOne({ slug: payload.districtSlug || 'kanyakumari' });
    const doc = await Destination.create({
      ...payload,
      slug,
      country: country._id,
      state: state._id,
      district: district._id,
      primaryCategory: (payload.primaryCategory || 'nature').toLowerCase(),
      coordinates: payload.coordinates || { lat: 8.1833, lng: 77.4119 },
      image: payload.image || '/images/kanyakumari-beach.jpg',
      imageAlt: payload.imageAlt || payload.name,
    });
    return doc.toObject();
  }
  const item = {
    _id: newId(),
    ...payload,
    slug,
    primaryCategory: (payload.primaryCategory || 'nature').toLowerCase(),
    coordinates: payload.coordinates || { lat: 8.1833, lng: 77.4119 },
    image: payload.image || '/images/kanyakumari-beach.jpg',
    imageAlt: payload.imageAlt || payload.name,
    isPublished: payload.isPublished !== false,
    createdAt: new Date().toISOString(),
  };
  mem.destinations.push(item);
  return item;
}

export async function updateDestination(slug, updates) {
  if (useMongo()) {
    return Destination.findOneAndUpdate({ slug }, { $set: updates }, { new: true }).lean();
  }
  const idx = mem.destinations.findIndex((d) => d.slug === slug);
  if (idx === -1) return null;
  mem.destinations[idx] = { ...mem.destinations[idx], ...updates };
  return mem.destinations[idx];
}

export async function deleteDestination(slug) {
  if (useMongo()) {
    return Destination.findOneAndDelete({ slug }).lean();
  }
  const idx = mem.destinations.findIndex((d) => d.slug === slug);
  if (idx === -1) return null;
  return mem.destinations.splice(idx, 1)[0];
}

// ---------------- Users & Auth ----------------
export async function createUser({ name, email, password, role = 'traveller', phone = '' }) {
  const normalizedEmail = email.toLowerCase().trim();
  if (useMongo()) {
    const doc = await User.create({ name, email: normalizedEmail, password, role, phone });
    return sanitizeUser(doc);
  }
  if (mem.users.some((u) => u.email === normalizedEmail)) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }
  const hash = await bcrypt.hash(password, 10);
  const user = {
    _id: newId(),
    name,
    email: normalizedEmail,
    password: hash,
    role,
    phone,
    preferredStyle: 'balanced',
    savedDestinations: [],
    tripHistory: [],
    createdAt: new Date().toISOString(),
  };
  mem.users.push(user);
  return sanitizeUser(user);
}

export async function findUserByEmailWithPassword(email) {
  const normalizedEmail = email.toLowerCase().trim();
  if (useMongo()) {
    return User.findOne({ email: normalizedEmail }).select('+password');
  }
  const user = mem.users.find((u) => u.email === normalizedEmail);
  if (!user) return null;
  return {
    ...user,
    matchPassword: (candidate) => bcrypt.compare(candidate, user.password),
  };
}

export async function getUserById(id) {
  if (useMongo()) {
    return User.findById(id).lean();
  }
  return sanitizeUser(mem.users.find((u) => String(u._id) === String(id)));
}

export async function updateUser(id, updates) {
  const safe = { ...updates };
  delete safe.password;
  delete safe.role;
  delete safe._id;
  if (useMongo()) {
    const doc = await User.findByIdAndUpdate(id, { $set: safe }, { new: true }).lean();
    return sanitizeUser(doc);
  }
  const idx = mem.users.findIndex((u) => String(u._id) === String(id));
  if (idx === -1) return null;
  mem.users[idx] = { ...mem.users[idx], ...safe };
  return sanitizeUser(mem.users[idx]);
}

export async function toggleSavedDestination(userId, slug) {
  if (useMongo()) {
    const user = await User.findById(userId);
    if (!user) return null;
    const exists = user.savedDestinations.includes(slug);
    user.savedDestinations = exists
      ? user.savedDestinations.filter((s) => s !== slug)
      : [...user.savedDestinations, slug];
    await user.save();
    return sanitizeUser(user);
  }
  const idx = mem.users.findIndex((u) => String(u._id) === String(userId));
  if (idx === -1) return null;
  const saved = mem.users[idx].savedDestinations || [];
  mem.users[idx].savedDestinations = saved.includes(slug)
    ? saved.filter((s) => s !== slug)
    : [...saved, slug];
  return sanitizeUser(mem.users[idx]);
}

// ---------------- Itineraries ----------------
export async function listItinerariesByUser(userId) {
  if (useMongo()) {
    return Itinerary.find({ user: userId }).sort({ createdAt: -1 }).lean();
  }
  return mem.itineraries
    .filter((it) => String(it.user) === String(userId))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function createItinerary(userId, payload) {
  if (useMongo()) {
    const doc = await Itinerary.create({ ...payload, user: userId });
    return doc.toObject();
  }
  const item = { _id: newId(), ...payload, user: String(userId), createdAt: new Date().toISOString() };
  mem.itineraries.unshift(item);
  return item;
}

export async function updateItinerary(id, userId, updates) {
  if (useMongo()) {
    return Itinerary.findOneAndUpdate({ _id: id, user: userId }, { $set: updates }, { new: true }).lean();
  }
  const idx = mem.itineraries.findIndex(
    (it) => String(it._id) === String(id) && String(it.user) === String(userId)
  );
  if (idx === -1) return null;
  mem.itineraries[idx] = { ...mem.itineraries[idx], ...updates };
  return mem.itineraries[idx];
}

export async function deleteItinerary(id, userId) {
  if (useMongo()) {
    return Itinerary.findOneAndDelete({ _id: id, user: userId }).lean();
  }
  const idx = mem.itineraries.findIndex(
    (it) => String(it._id) === String(id) && String(it.user) === String(userId)
  );
  if (idx === -1) return null;
  return mem.itineraries.splice(idx, 1)[0];
}

// ---------------- Guides & Experiences ----------------
export async function listGuides({ includeUnapproved = false } = {}) {
  if (useMongo()) {
    return Guide.find(includeUnapproved ? {} : { approved: true }).sort({ createdAt: -1 }).lean();
  }
  return includeUnapproved ? mem.guides : mem.guides.filter((g) => g.approved);
}

export async function createGuide(payload) {
  if (useMongo()) {
    return (await Guide.create(payload)).toObject();
  }
  const item = { _id: newId(), enquiries: [], ...payload, createdAt: new Date().toISOString() };
  mem.guides.unshift(item);
  return item;
}

export async function updateGuide(id, updates) {
  if (useMongo()) {
    return Guide.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  }
  const idx = mem.guides.findIndex((g) => String(g._id) === String(id));
  if (idx === -1) return null;
  mem.guides[idx] = { ...mem.guides[idx], ...updates };
  return mem.guides[idx];
}

export async function addGuideEnquiry(id, enquiry) {
  if (useMongo()) {
    return Guide.findByIdAndUpdate(id, { $push: { enquiries: enquiry } }, { new: true }).lean();
  }
  const g = mem.guides.find((item) => String(item._id) === String(id));
  if (!g) return null;
  g.enquiries = [...(g.enquiries || []), { ...enquiry, createdAt: new Date().toISOString() }];
  return g;
}

export async function listExperiences({ category } = {}) {
  if (useMongo()) {
    const query = { approved: true };
    if (category && category !== 'all') query.category = category;
    return Experience.find(query).sort({ createdAt: -1 }).lean();
  }
  return mem.experiences.filter((e) => e.approved && (!category || category === 'all' || e.category === category));
}

// ---------------- Partner Submissions ----------------
export async function createPartnerSubmission(payload, userId = null) {
  const trackingCode = generateTrackingCode('GDO');
  if (useMongo()) {
    return (
      await PartnerSubmission.create({ ...payload, submittedBy: userId, trackingCode, status: 'pending' })
    ).toObject();
  }
  const item = {
    _id: newId(),
    ...payload,
    submittedBy: userId ? String(userId) : null,
    trackingCode,
    status: 'pending',
    adminNotes: '',
    createdAt: new Date().toISOString(),
  };
  mem.partnerSubmissions.unshift(item);
  return item;
}

export async function findPartnerSubmissionByCode(code) {
  const norm = code.trim().toUpperCase();
  if (useMongo()) {
    return PartnerSubmission.findOne({ trackingCode: norm }).lean();
  }
  return mem.partnerSubmissions.find((p) => p.trackingCode === norm) || null;
}

export async function listPartnerSubmissions({ userId } = {}) {
  if (useMongo()) {
    const query = userId ? { submittedBy: userId } : {};
    return PartnerSubmission.find(query).sort({ createdAt: -1 }).lean();
  }
  return userId
    ? mem.partnerSubmissions.filter((p) => String(p.submittedBy) === String(userId))
    : mem.partnerSubmissions;
}

export async function updatePartnerSubmissionStatus(id, { status, adminNotes }) {
  let doc;
  if (useMongo()) {
    doc = await PartnerSubmission.findByIdAndUpdate(
      id,
      { $set: { status, ...(adminNotes !== undefined ? { adminNotes } : {}) } },
      { new: true }
    ).lean();
  } else {
    const idx = mem.partnerSubmissions.findIndex((p) => String(p._id) === String(id));
    if (idx === -1) return null;
    mem.partnerSubmissions[idx] = {
      ...mem.partnerSubmissions[idx],
      status,
      ...(adminNotes !== undefined ? { adminNotes } : {}),
    };
    doc = mem.partnerSubmissions[idx];
  }

  // When admin approves a local-guide submission, automatically publish a verified guide listing.
  if (doc && status === 'approved' && doc.submissionType === 'local-guide') {
    await createGuide({
      name: doc.businessOrGuideName,
      location: doc.locality,
      languages: doc.languages?.length ? doc.languages : ['Tamil', 'English'],
      experienceYears: doc.experienceYears || 0,
      expertise: doc.expertiseOrCategory ? [doc.expertiseOrCategory] : ['Kanyakumari Local Tours'],
      bio: doc.description,
      contactEmail: doc.email,
      contactPhone: doc.phone,
      verificationStatus: 'verified',
      isSample: false,
      approved: true,
    });
  }
  return doc;
}

// ---------------- Reviews ----------------
export async function listReviews({ status = 'approved', destinationSlug, includeAll = false } = {}) {
  if (useMongo()) {
    const query = includeAll ? {} : { status };
    if (destinationSlug) query.destinationSlug = destinationSlug;
    return Review.find(query).sort({ createdAt: -1 }).lean();
  }
  return mem.reviews.filter((r) => {
    if (!includeAll && r.status !== status) return false;
    if (destinationSlug && r.destinationSlug !== destinationSlug) return false;
    return true;
  });
}

export async function createReview(payload, userId = null) {
  if (useMongo()) {
    return (await Review.create({ ...payload, user: userId, status: 'pending', isSample: false })).toObject();
  }
  const item = {
    _id: newId(),
    ...payload,
    user: userId ? String(userId) : null,
    status: 'pending',
    isSample: false,
    createdAt: new Date().toISOString(),
  };
  mem.reviews.unshift(item);
  return item;
}

export async function updateReviewStatus(id, status) {
  if (useMongo()) {
    return Review.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
  }
  const idx = mem.reviews.findIndex((r) => String(r._id) === String(id));
  if (idx === -1) return null;
  mem.reviews[idx] = { ...mem.reviews[idx], status };
  return mem.reviews[idx];
}

// ---------------- Safety ----------------
export async function listSafetyResources() {
  if (useMongo()) {
    return SafetyResource.find({ districtSlug: 'kanyakumari' }).sort({ type: 1, priority: 1 }).lean();
  }
  return [...mem.safetyResources].sort((a, b) => a.type.localeCompare(b.type) || a.priority - b.priority);
}

// ---------------- Analytics ----------------
export async function getAdminAnalytics() {
  const destinations = await listDestinations({ includeUnpublished: true });
  const guides = await listGuides({ includeUnapproved: true });
  const partners = await listPartnerSubmissions();
  const reviews = await listReviews({ includeAll: true });
  const itineraryCount = useMongo() ? await Itinerary.countDocuments() : mem.itineraries.length;
  const userCount = useMongo() ? await User.countDocuments() : mem.users.length;

  const byCategoryMap = {};
  destinations.forEach((d) => {
    const key = d.primaryCategory || 'other';
    byCategoryMap[key] = (byCategoryMap[key] || 0) + 1;
  });

  return {
    totals: {
      destinations: destinations.length,
      publishedDestinations: destinations.filter((d) => d.isPublished !== false).length,
      verifiedGuides: guides.filter((g) => g.approved && g.verificationStatus === 'verified').length,
      pendingPartners: partners.filter((p) => p.status === 'pending' || p.status === 'under-review').length,
      totalPartners: partners.length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length,
      savedItineraries: itineraryCount,
      registeredUsers: userCount,
    },
    destinationsByCategory: Object.entries(byCategoryMap).map(([name, count]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count,
    })),
    partnerStatusBreakdown: ['pending', 'under-review', 'approved', 'rejected'].map((status) => ({
      status,
      count: partners.filter((p) => p.status === status).length,
    })),
    db: getDbStatus(),
  };
}
