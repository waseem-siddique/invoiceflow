import { Router } from 'express';
import Invoice from '../models/Invoice.js';
import Client from '../models/Client.js';
import { protect } from '../middleware/auth.js';
import { enforceLimit } from '../middleware/planLimits.js';
import { sendInvoiceEmail } from '../utils/mailer.js';

const router = Router();
router.use(protect);

async function nextInvoiceNumber(ownerId) {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;
  const last = await Invoice.find({ owner: ownerId, number: { $regex: `^${prefix}` } })
    .sort({ number: -1 })
    .limit(1);
  const lastSeq = last.length ? parseInt(last[0].number.slice(prefix.length), 10) : 0;
  return `${prefix}${String(lastSeq + 1).padStart(4, '0')}`;
}

// GET /api/invoices?status=&client=
router.get('/', async (req, res, next) => {
  try {
    const filter = { owner: req.user._id };
    if (req.query.client) filter.client = req.query.client;
    let invoices = await Invoice.find(filter).populate('client', 'name company email').sort({ createdAt: -1 });
    if (req.query.status) {
      invoices = invoices.filter((inv) => inv.effectiveStatus === req.query.status);
    }
    res.json({ invoices });
  } catch (err) {
    next(err);
  }
});

// POST /api/invoices
router.post('/', enforceLimit('invoices'), async (req, res, next) => {
  try {
    const { client, issueDate, dueDate, items, taxRate, notes, status } = req.body;
    if (!client || !dueDate) return res.status(400).json({ message: 'Client and due date are required' });
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one line item is required' });
    }
    const clientDoc = await Client.findOne({ _id: client, owner: req.user._id });
    if (!clientDoc) return res.status(400).json({ message: 'Client not found' });

    const invoice = await Invoice.create({
      owner: req.user._id,
      client,
      number: await nextInvoiceNumber(req.user._id),
      issueDate: issueDate || Date.now(),
      dueDate,
      items,
      taxRate: taxRate || 0,
      notes,
      status: status === 'sent' ? 'sent' : 'draft',
    });
    await invoice.populate('client', 'name company email');
    res.status(201).json({ invoice });
  } catch (err) {
    next(err);
  }
});

// GET /api/invoices/:id
router.get('/:id', async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, owner: req.user._id }).populate('client');
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

// PUT /api/invoices/:id  (only drafts and sent invoices can be edited)
router.put('/:id', async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, owner: req.user._id });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    if (invoice.status === 'paid') return res.status(400).json({ message: 'Paid invoices cannot be edited' });

    const { client, issueDate, dueDate, items, taxRate, notes } = req.body;
    if (client) {
      const clientDoc = await Client.findOne({ _id: client, owner: req.user._id });
      if (!clientDoc) return res.status(400).json({ message: 'Client not found' });
      invoice.client = client;
    }
    if (issueDate) invoice.issueDate = issueDate;
    if (dueDate) invoice.dueDate = dueDate;
    if (Array.isArray(items) && items.length) invoice.items = items;
    if (taxRate !== undefined) invoice.taxRate = taxRate;
    if (notes !== undefined) invoice.notes = notes;
    await invoice.save();
    await invoice.populate('client', 'name company email');
    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/invoices/:id/status  { status: 'sent' | 'paid' | 'draft' }
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['draft', 'sent', 'paid'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const invoice = await Invoice.findOne({ _id: req.params.id, owner: req.user._id });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    invoice.status = status;
    invoice.paidAt = status === 'paid' ? new Date() : undefined;
    await invoice.save();
    await invoice.populate('client', 'name company email');
    res.json({ invoice });
  } catch (err) {
    next(err);
  }
});

// POST /api/invoices/:id/send — email the invoice to the client (Pro only)
router.post('/:id/send', async (req, res, next) => {
  try {
    if (req.user.plan !== 'pro') {
      return res.status(403).json({
        code: 'PRO_FEATURE',
        message: 'Emailing invoices to clients is a Pro feature. Upgrade to unlock it.',
      });
    }
    const invoice = await Invoice.findOne({ _id: req.params.id, owner: req.user._id }).populate('client');
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const result = await sendInvoiceEmail(invoice, req.user);
    if (invoice.status === 'draft') {
      invoice.status = 'sent';
      await invoice.save();
    }
    res.json({
      message: result.dev
        ? `Dev mode — no SMTP configured, but ${invoice.number} was marked as sent`
        : `Invoice ${invoice.number} emailed to ${invoice.client.email}`,
      invoice,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/invoices/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.json({ message: 'Invoice deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
