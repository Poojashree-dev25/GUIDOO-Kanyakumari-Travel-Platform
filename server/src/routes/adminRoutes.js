import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getAdminAnalytics,
  listDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
  listGuides,
  updateGuide,
  listPartnerSubmissions,
  updatePartnerSubmissionStatus,
  listReviews,
  updateReviewStatus,
} from '../services/dataStore.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/analytics', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await getAdminAnalytics() });
  } catch (err) {
    next(err);
  }
});

// Destinations CRUD
router.get('/destinations', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listDestinations({ includeUnpublished: true }) });
  } catch (err) {
    next(err);
  }
});

router.post('/destinations', async (req, res, next) => {
  try {
    if (!req.body?.name || !req.body?.summary || !req.body?.description) {
      return res.status(400).json({ success: false, message: 'Name, summary, and description are required.' });
    }
    const created = await createDestination(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.put('/destinations/:slug', async (req, res, next) => {
  try {
    const updated = await updateDestination(req.params.slug, req.body || {});
    if (!updated) return res.status(404).json({ success: false, message: 'Destination not found.' });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/destinations/:slug', async (req, res, next) => {
  try {
    const removed = await deleteDestination(req.params.slug);
    if (!removed) return res.status(404).json({ success: false, message: 'Destination not found.' });
    res.json({ success: true, message: 'Destination deleted.' });
  } catch (err) {
    next(err);
  }
});

// Guides management
router.get('/guides', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listGuides({ includeUnapproved: true }) });
  } catch (err) {
    next(err);
  }
});

router.patch('/guides/:id', async (req, res, next) => {
  try {
    const updated = await updateGuide(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ success: false, message: 'Guide not found.' });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// Partner submissions review
router.get('/partners', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listPartnerSubmissions() });
  } catch (err) {
    next(err);
  }
});

router.patch('/partners/:id', async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body || {};
    if (!['pending', 'under-review', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }
    const updated = await updatePartnerSubmissionStatus(req.params.id, { status, adminNotes });
    if (!updated) return res.status(404).json({ success: false, message: 'Submission not found.' });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// Review moderation
router.get('/reviews', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listReviews({ includeAll: true }) });
  } catch (err) {
    next(err);
  }
});

router.patch('/reviews/:id', async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid review status.' });
    }
    const updated = await updateReviewStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Review not found.' });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
