import { Router } from 'express';
import { listDestinations, getDestinationBySlug, listReviews } from '../services/dataStore.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { category, search, featured, district } = req.query;
    const data = await listDestinations({
      category,
      search,
      featured,
      district: district || 'kanyakumari',
    });
    res.json({ success: true, count: data.length, district: district || 'kanyakumari', data });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const destination = await getDestinationBySlug(req.params.slug);
    if (!destination) {
      return res.status(404).json({ success: false, message: 'Destination not found.' });
    }
    const all = await listDestinations({ district: 'kanyakumari' });
    const related = (destination.relatedSlugs || [])
      .map((s) => all.find((d) => d.slug === s))
      .filter(Boolean);
    const reviews = await listReviews({ status: 'approved', destinationSlug: destination.slug });
    res.json({ success: true, data: destination, related, reviews });
  } catch (err) {
    next(err);
  }
});

export default router;
