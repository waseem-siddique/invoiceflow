import { Router } from 'express';
import Invoice from '../models/Invoice.js';
import Client from '../models/Client.js';
import { protect } from '../middleware/auth.js';
import { FREE_LIMITS } from '../middleware/planLimits.js';

const router = Router();
router.use(protect);

// GET /api/dashboard  — all stats for the dashboard page in one call
router.get('/', async (req, res, next) => {
  try {
    const owner = req.user._id;
    const [invoices, clientCount] = await Promise.all([
      Invoice.find({ owner }).populate('client', 'name company'),
      Client.countDocuments({ owner }),
    ]);

    let totalRevenue = 0; // paid
    let outstanding = 0; // sent, not yet due
    let overdueAmount = 0;
    const statusCounts = { draft: 0, sent: 0, paid: 0, overdue: 0 };

    for (const inv of invoices) {
      const st = inv.effectiveStatus;
      statusCounts[st]++;
      if (st === 'paid') totalRevenue += inv.total;
      else if (st === 'sent') outstanding += inv.total;
      else if (st === 'overdue') overdueAmount += inv.total;
    }

    // Monthly revenue (paid invoices) for the last 6 months
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString('en', { month: 'short' }),
        revenue: 0,
        invoiced: 0,
      });
    }
    for (const inv of invoices) {
      const d = inv.paidAt || inv.issueDate;
      const issued = inv.issueDate ? new Date(inv.issueDate) : null;
      if (issued) {
        const m = months.find((x) => x.key === `${issued.getFullYear()}-${issued.getMonth()}`);
        if (m) m.invoiced += inv.total;
      }
      if (inv.effectiveStatus === 'paid' && d) {
        const pd = new Date(d);
        const m = months.find((x) => x.key === `${pd.getFullYear()}-${pd.getMonth()}`);
        if (m) m.revenue += inv.total;
      }
    }

    const recentInvoices = [...invoices]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5)
      .map((inv) => ({
        _id: inv._id,
        number: inv.number,
        client: inv.client,
        total: inv.total,
        status: inv.effectiveStatus,
        dueDate: inv.dueDate,
      }));

    res.json({
      stats: {
        totalRevenue,
        outstanding,
        overdueAmount,
        invoiceCount: invoices.length,
        clientCount,
      },
      statusCounts,
      monthly: months.map(({ label, revenue, invoiced }) => ({ label, revenue, invoiced })),
      recentInvoices,
      usage: {
        plan: req.user.plan,
        clients: { used: clientCount, limit: req.user.plan === 'pro' ? null : FREE_LIMITS.clients },
        invoices: { used: invoices.length, limit: req.user.plan === 'pro' ? null : FREE_LIMITS.invoices },
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
