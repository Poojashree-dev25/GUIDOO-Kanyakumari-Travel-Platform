import { Router } from 'express';
import {
  listGuides,
  addGuideEnquiry,
  listExperiences,
  listSafetyResources,
  listReviews,
  createReview,
  createPartnerSubmission,
  findPartnerSubmissionByCode,
  listPartnerSubmissions,
  toggleSavedDestination,
  updateUser,
  listDestinations,
  listItinerariesByUser,
} from '../services/dataStore.js';
import { protect, optionalAuth } from '../middleware/auth.js';

export const guideRoutes = Router();
guideRoutes.get('/', async (_req, res, next) => {
  try {
    const data = await listGuides({ includeUnapproved: false });
    res.json({
      success: true,
      count: data.length,
      note: data.length === 0 ? 'No admin-verified guides published yet. Local guides can apply via the Partner Portal.' : undefined,
      data,
    });
  } catch (err) {
    next(err);
  }
});

guideRoutes.post('/:id/enquire', async (req, res, next) => {
  try {
    const { travellerName, travellerEmail, preferredDate, message } = req.body || {};
    if (!travellerName || !travellerEmail || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }
    const updated = await addGuideEnquiry(req.params.id, { travellerName, travellerEmail, preferredDate, message });
    if (!updated) return res.status(404).json({ success: false, message: 'Guide not found.' });
    res.status(201).json({ success: true, message: 'Enquiry sent to the guide.' });
  } catch (err) {
    next(err);
  }
});

export const experienceRoutes = Router();
experienceRoutes.get('/', async (req, res, next) => {
  try {
    const data = await listExperiences({ category: req.query.category });
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

export const safetyRoutes = Router();
safetyRoutes.get('/', async (_req, res, next) => {
  try {
    const data = await listSafetyResources();
    res.json({
      success: true,
      disclaimer:
        'GUIDOO surfaces publicly listed official Kanyakumari district helplines and safety tips. It does not guarantee safety or dispatch emergency-response services.',
      data,
    });
  } catch (err) {
    next(err);
  }
});

export const reviewRoutes = Router();
reviewRoutes.get('/', async (req, res, next) => {
  try {
    const data = await listReviews({ status: 'approved', destinationSlug: req.query.destinationSlug });
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

reviewRoutes.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { authorName, targetType = 'destination', destinationSlug = '', rating, title = '', comment } = req.body || {};
    if (!authorName || !comment || !rating) {
      return res.status(400).json({ success: false, message: 'Name, rating, and comment are required.' });
    }
    const review = await createReview(
      { authorName, targetType, destinationSlug, rating: Number(rating), title, comment },
      req.user?._id || null
    );
    res.status(201).json({
      success: true,
      message: 'Review submitted for admin moderation before appearing publicly.',
      data: review,
    });
  } catch (err) {
    next(err);
  }
});

export const partnerRoutes = Router();
partnerRoutes.post('/apply', optionalAuth, async (req, res, next) => {
  try {
    const {
      submissionType,
      businessOrGuideName,
      contactPerson,
      email,
      phone,
      locality,
      languages,
      experienceYears,
      expertiseOrCategory,
      description,
      indicativePricingNote,
      websiteOrSocial,
    } = req.body || {};

    if (!submissionType || !businessOrGuideName || !contactPerson || !email || !phone || !locality || !description) {
      return res.status(400).json({ success: false, message: 'Please complete all required application fields.' });
    }
    const submission = await createPartnerSubmission(
      {
        submissionType,
        businessOrGuideName,
        contactPerson,
        email,
        phone,
        locality,
        languages: Array.isArray(languages)
          ? languages
          : typeof languages === 'string'
            ? languages.split(',').map((s) => s.trim()).filter(Boolean)
            : [],
        experienceYears: Number(experienceYears) || 0,
        expertiseOrCategory: expertiseOrCategory || '',
        description,
        indicativePricingNote: indicativePricingNote || '',
        websiteOrSocial: websiteOrSocial || '',
      },
      req.user?._id || null
    );
    res.status(201).json({
      success: true,
      message: 'Application submitted! Admin approval is required before public listing.',
      data: submission,
    });
  } catch (err) {
    next(err);
  }
});

partnerRoutes.get('/status/:code', async (req, res, next) => {
  try {
    const submission = await findPartnerSubmissionByCode(req.params.code);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'No application found for that tracking code.' });
    }
    res.json({
      success: true,
      data: {
        trackingCode: submission.trackingCode,
        businessOrGuideName: submission.businessOrGuideName,
        submissionType: submission.submissionType,
        locality: submission.locality,
        status: submission.status,
        adminNotes: submission.adminNotes,
        createdAt: submission.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

partnerRoutes.get('/mine', protect, async (req, res, next) => {
  try {
    const data = await listPartnerSubmissions({ userId: req.user._id });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export const userRoutes = Router();
userRoutes.use(protect);

userRoutes.get('/dashboard', async (req, res, next) => {
  try {
    const [allDestinations, itineraries] = await Promise.all([
      listDestinations({ district: 'kanyakumari' }),
      listItinerariesByUser(req.user._id),
    ]);
    const savedSlugs = req.user.savedDestinations || [];
    const savedDestinations = allDestinations.filter((d) => savedSlugs.includes(d.slug));
    res.json({
      success: true,
      data: {
        user: req.user,
        savedDestinations,
        itineraries,
        tripHistory: req.user.tripHistory || [],
      },
    });
  } catch (err) {
    next(err);
  }
});

userRoutes.post('/saved-destinations/:slug', async (req, res, next) => {
  try {
    const user = await toggleSavedDestination(req.user._id, req.params.slug);
    res.json({ success: true, savedDestinations: user.savedDestinations, user });
  } catch (err) {
    next(err);
  }
});

userRoutes.put('/profile', async (req, res, next) => {
  try {
    const { name, phone, preferredStyle, tripHistory } = req.body || {};
    const updated = await updateUser(req.user._id, {
      ...(name ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(preferredStyle ? { preferredStyle } : {}),
      ...(Array.isArray(tripHistory) ? { tripHistory } : {}),
    });
    res.json({ success: true, user: updated });
  } catch (err) {
    next(err);
  }
});
