import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { FREE_LIMITS } from '../middleware/planLimits.js';

const router = Router();
router.use(protect);

export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: [`Up to ${FREE_LIMITS.clients} clients`, `Up to ${FREE_LIMITS.invoices} invoices`, 'Dashboard analytics', 'Printable invoices'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 12,
    features: ['Unlimited clients', 'Unlimited invoices', 'Email invoices to clients', 'Dashboard analytics', 'Printable invoices', 'Priority support'],
  },
];

// GET /api/billing/plans
router.get('/plans', (req, res) => {
  res.json({ plans: PLANS, currentPlan: req.user.plan });
});

// POST /api/billing/upgrade  — mock checkout: instantly upgrades to Pro
router.post('/upgrade', async (req, res, next) => {
  try {
    if (req.user.plan === 'pro') return res.status(400).json({ message: 'Already on the Pro plan' });
    req.user.plan = 'pro';
    req.user.planUpgradedAt = new Date();
    await req.user.save();
    res.json({ message: 'Upgraded to Pro 🎉', user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

// POST /api/billing/downgrade
router.post('/downgrade', async (req, res, next) => {
  try {
    if (req.user.plan === 'free') return res.status(400).json({ message: 'Already on the Free plan' });
    req.user.plan = 'free';
    req.user.planUpgradedAt = undefined;
    await req.user.save();
    res.json({ message: 'Downgraded to Free', user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
