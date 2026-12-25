import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/index.js';
import { initializeDataStore } from '../src/services/dataStore.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

test.before(async () => {
  await initializeDataStore();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(() => {
  server?.close();
});

async function api(path, options = {}) {
  const { headers, ...rest } = options;
  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(headers || {}) },
  });
  return { status: res.status, json: await res.json() };
}

test('health endpoint confirms Kanyakumari launch market', async () => {
  const { status, json } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(json.success, true);
  assert.match(json.launchMarket, /Kanyakumari/i);
});

test('geo hierarchy contains India -> Tamil Nadu -> Kanyakumari only', async () => {
  const districts = await api('/api/geo/districts');
  assert.equal(districts.status, 200);
  assert.equal(districts.json.data.length, 1);
  assert.equal(districts.json.data[0].slug, 'kanyakumari');

  const cats = await api('/api/geo/categories');
  assert.ok(cats.json.data.length >= 7);
});

test('destinations returns 14 Kanyakumari curated locations & filtering works', async () => {
  const all = await api('/api/destinations');
  assert.equal(all.status, 200);
  assert.equal(all.json.count, 14);

  const beaches = await api('/api/destinations?category=beaches');
  assert.ok(beaches.json.count >= 3);

  const detail = await api('/api/destinations/padmanabhapuram-palace');
  assert.equal(detail.status, 200);
  assert.equal(detail.json.data.name, 'Padmanabhapuram Palace');
  assert.ok(Array.isArray(detail.json.related));
});

test('trip planner generates day-wise Kanyakumari itinerary with fallback', async () => {
  const plan = await api('/api/trips/generate', {
    method: 'POST',
    body: JSON.stringify({
      startingLocation: 'Nagercoil',
      durationDays: 3,
      travellers: 4,
      budgetTier: 'moderate',
      interests: ['heritage', 'beaches', 'waterfalls'],
      travelStyle: 'balanced',
    }),
  });
  assert.equal(plan.status, 200);
  assert.equal(plan.json.data.days.length, 3);
  assert.ok(plan.json.data.estimatedBudget.totalGroupINR > 0);
  assert.equal(plan.json.data.generatedBy, 'rule-based-fallback');
});

test('auth, saved destinations, itineraries, partner workflow, and admin RBAC', async () => {
  // Register traveller
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Traveller',
      email: 'traveller@test.local',
      password: 'StrongPassword123',
    }),
  });
  assert.equal(reg.status, 201);
  const travellerToken = reg.json.token;

  // Traveller forbidden on admin route
  const forbidden = await api('/api/admin/analytics', {
    headers: { Authorization: `Bearer ${travellerToken}` },
  });
  assert.equal(forbidden.status, 403);

  // Save a destination
  const saveDest = await api('/api/user/saved-destinations/kanyakumari-beach', {
    method: 'POST',
    headers: { Authorization: `Bearer ${travellerToken}` },
  });
  assert.equal(saveDest.status, 200);
  assert.ok(saveDest.json.savedDestinations.includes('kanyakumari-beach'));

  // Partner application & status lookup
  const apply = await api('/api/partners/apply', {
    method: 'POST',
    body: JSON.stringify({
      submissionType: 'local-guide',
      businessOrGuideName: 'Kumari Coastal Walks',
      contactPerson: 'Arun',
      email: 'arun@example.local',
      phone: '9876543210',
      locality: 'Kanyakumari',
      languages: 'Tamil, English',
      experienceYears: 4,
      description: 'Heritage and shoreline storytelling walks.',
    }),
  });
  assert.equal(apply.status, 201);
  const code = apply.json.data.trackingCode;
  const subId = apply.json.data._id;

  const lookup = await api(`/api/partners/status/${code}`);
  assert.equal(lookup.status, 200);
  assert.equal(lookup.json.data.status, 'pending');

  // Admin login & approve guide
  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
    }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.json.token;

  const approve = await api(`/api/admin/partners/${subId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'approved', adminNotes: 'Verified test guide.' }),
  });
  assert.equal(approve.status, 200);

  const guides = await api('/api/guides');
  assert.ok(guides.json.data.some((g) => g.name === 'Kumari Coastal Walks' && g.verificationStatus === 'verified'));
});
