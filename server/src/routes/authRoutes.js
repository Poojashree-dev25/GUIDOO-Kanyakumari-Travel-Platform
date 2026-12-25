import { Router } from 'express';
import { createUser, findUserByEmailWithPassword, getUserById } from '../services/dataStore.js';
import { signToken, protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });
    }
    const user = await createUser({ name, email, password, phone, role: 'traveller' });
    const token = signToken(user);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await findUserByEmailWithPassword(email);
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const safeUser = await getUserById(user._id);
    const token = signToken(safeUser);
    res.json({ success: true, token, user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

export default router;
