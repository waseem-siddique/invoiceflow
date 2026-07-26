import { Router } from 'express';
import Client from '../models/Client.js';
import Invoice from '../models/Invoice.js';
import { protect } from '../middleware/auth.js';
import { enforceLimit } from '../middleware/planLimits.js';

const router = Router();
router.use(protect);

// GET /api/clients?search=
router.get('/', async (req, res, next) => {
  try {
    const filter = { owner: req.user._id };
    if (req.query.search) {
      const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { company: rx }];
    }
    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json({ clients });
  } catch (err) {
    next(err);
  }
});

// POST /api/clients
router.post('/', enforceLimit('clients'), async (req, res, next) => {
  try {
    const { name, email, phone, company, address, notes } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });
    const client = await Client.create({ owner: req.user._id, name, email, phone, company, address, notes });
    res.status(201).json({ client });
  } catch (err) {
    next(err);
  }
});

// GET /api/clients/:id
router.get('/:id', async (req, res, next) => {
  try {
    const client = await Client.findOne({ _id: req.params.id, owner: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found' });
    const invoices = await Invoice.find({ owner: req.user._id, client: client._id }).sort({ createdAt: -1 });
    res.json({ client, invoices });
  } catch (err) {
    next(err);
  }
});

// PUT /api/clients/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { name, email, phone, company, address, notes } = req.body;
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { name, email, phone, company, address, notes },
      { new: true, runValidators: true }
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json({ client });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/clients/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const client = await Client.findOne({ _id: req.params.id, owner: req.user._id });
    if (!client) return res.status(404).json({ message: 'Client not found' });
    const invoiceCount = await Invoice.countDocuments({ owner: req.user._id, client: client._id });
    if (invoiceCount > 0) {
      return res.status(400).json({ message: `Cannot delete: this client has ${invoiceCount} invoice(s). Delete those first.` });
    }
    await client.deleteOne();
    res.json({ message: 'Client deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
