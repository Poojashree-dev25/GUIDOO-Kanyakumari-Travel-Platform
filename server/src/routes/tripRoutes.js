import { Router } from 'express';
import {
  listDestinations,
  listItinerariesByUser,
  createItinerary,
  updateItinerary,
  deleteItinerary,
} from '../services/dataStore.js';
import { generateKanyakumariItinerary, computeBudgetEstimate } from '../services/tripPlanner.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/generate', async (req, res, next) => {
  try {
    const destinations = await listDestinations({ district: 'kanyakumari' });
    const plan = await generateKanyakumariItinerary(req.body || {}, destinations);
    res.json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
});

router.post('/budget', (req, res) => {
  const { durationDays = 2, travellers = 2, budgetTier = 'moderate', budgetCapINR = null } = req.body || {};
  const estimate = computeBudgetEstimate({
    durationDays: Math.min(Math.max(Number(durationDays) || 2, 1), 14),
    travellers: Math.min(Math.max(Number(travellers) || 2, 1), 30),
    budgetTier,
    budgetCapINR,
  });
  res.json({ success: true, data: estimate });
});

router.get('/saved', protect, async (req, res, next) => {
  try {
    const data = await listItinerariesByUser(req.user._id);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

router.post('/saved', protect, async (req, res, next) => {
  try {
    if (!req.body?.title || !Array.isArray(req.body?.days)) {
      return res.status(400).json({ success: false, message: 'Itinerary title and days are required.' });
    }
    const created = await createItinerary(req.user._id, req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

router.put('/saved/:id', protect, async (req, res, next) => {
  try {
    const updated = await updateItinerary(req.params.id, req.user._id, req.body || {});
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Itinerary not found.' });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/saved/:id', protect, async (req, res, next) => {
  try {
    const deleted = await deleteItinerary(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Itinerary not found.' });
    }
    res.json({ success: true, message: 'Itinerary removed.' });
  } catch (err) {
    next(err);
  }
});

export default router;
