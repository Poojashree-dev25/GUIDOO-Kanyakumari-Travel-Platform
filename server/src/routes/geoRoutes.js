import { Router } from 'express';
import { listCountries, listStates, listDistricts, listCategories } from '../services/dataStore.js';

const router = Router();

router.get('/countries', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listCountries() });
  } catch (err) {
    next(err);
  }
});

router.get('/states', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listStates() });
  } catch (err) {
    next(err);
  }
});

router.get('/districts', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listDistricts() });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    res.json({ success: true, data: await listCategories() });
  } catch (err) {
    next(err);
  }
});

export default router;
