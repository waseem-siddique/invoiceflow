import { Router } from 'express';
import User from '../models/User.js';
import Client from '../models/Client.js';
import Invoice from '../models/Invoice.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();
router.use(protect, adminOnly);

// GET /api/admin/users — all users with usage counts
router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const withCounts = await Promise.all(
      users.map(async (u) => {
        const [clients, invoices] = await Promise.all([
          Client.countDocuments({ owner: u._id }),
          Invoice.countDocuments({ owner: u._id }),
        ]);
        return { ...u.toSafeJSON(), clientCount: clients, invoiceCount: invoices };
      })
    );
    res.json({ users: withCounts });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/stats — platform-wide numbers
router.get('/stats', async (req, res, next) => {
  try {
    const [userCount, proCount, clientCount, invoiceCount] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ plan: 'pro' }),
      Client.countDocuments(),
      Invoice.countDocuments(),
    ]);
    res.json({ stats: { userCount, proCount, clientCount, invoiceCount } });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id  { active } — activate/deactivate an account
router.patch('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own account' });
    }
    if (typeof req.body.active === 'boolean') user.active = req.body.active;
    await user.save();
    res.json({ user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
