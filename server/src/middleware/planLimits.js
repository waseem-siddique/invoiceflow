import Client from '../models/Client.js';
import Invoice from '../models/Invoice.js';

export const FREE_LIMITS = { clients: 3, invoices: 10 };

// Block creation when a free-plan user hits their quota.
// Responds with code PLAN_LIMIT so the frontend can show an upgrade prompt.
export function enforceLimit(resource) {
  return async (req, res, next) => {
    if (req.user.plan === 'pro') return next();
    const Model = resource === 'clients' ? Client : Invoice;
    const count = await Model.countDocuments({ owner: req.user._id });
    if (count >= FREE_LIMITS[resource]) {
      return res.status(403).json({
        code: 'PLAN_LIMIT',
        message: `Free plan is limited to ${FREE_LIMITS[resource]} ${resource}. Upgrade to Pro for unlimited ${resource}.`,
      });
    }
    next();
  };
}
