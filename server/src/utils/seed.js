// Seeds the database with a demo admin + demo user and sample data.
// Run with: npm run seed
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Client from '../models/Client.js';
import Invoice from '../models/Invoice.js';

dotenv.config();

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function monthsAgo(n, day = 15) {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() - n, day);
}

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Client.deleteMany({}), Invoice.deleteMany({})]);

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@invoiceflow.dev',
    password: 'admin123',
    role: 'admin',
    plan: 'pro',
    company: 'InvoiceFlow HQ',
  });

  const demo = await User.create({
    name: 'Waseem Siddique',
    email: 'demo@invoiceflow.dev',
    password: 'demo123',
    role: 'user',
    plan: 'pro',
    company: 'Siddique Web Studio',
  });

  const freeUser = await User.create({
    name: 'Freya Freelancer',
    email: 'free@invoiceflow.dev',
    password: 'free123',
    role: 'user',
    plan: 'free',
    company: 'Freya Designs',
  });

  const clientData = [
    { name: 'Aarav Mehta', email: 'aarav@techcorp.io', company: 'TechCorp Solutions', phone: '+91 98765 43210', address: '12 MG Road, Bengaluru' },
    { name: 'Sara Khan', email: 'sara@pixelworks.com', company: 'PixelWorks Media', phone: '+91 91234 56780', address: '45 Banjara Hills, Hyderabad' },
    { name: 'John Carter', email: 'john@nimbus.dev', company: 'Nimbus Cloud Ltd', phone: '+1 415 555 0132', address: '500 Market St, San Francisco' },
    { name: 'Priya Sharma', email: 'priya@greenmart.in', company: 'GreenMart Retail', phone: '+91 99887 76655', address: '8 Park Street, Kolkata' },
    { name: 'Elena Rossi', email: 'elena@studiorossi.it', company: 'Studio Rossi', phone: '+39 06 555 0199', address: 'Via Roma 22, Milan' },
  ];
  const clients = await Client.create(clientData.map((c) => ({ ...c, owner: demo._id })));

  const invoices = [
    // Paid invoices spread over the last 6 months (drives the revenue chart)
    { client: 0, status: 'paid', issue: monthsAgo(5), paid: monthsAgo(5, 25), items: [{ description: 'Landing page design', quantity: 1, rate: 45000 }], taxRate: 18 },
    { client: 1, status: 'paid', issue: monthsAgo(4), paid: monthsAgo(4, 22), items: [{ description: 'Brand identity package', quantity: 1, rate: 60000 }, { description: 'Social media kit', quantity: 1, rate: 15000 }], taxRate: 18 },
    { client: 2, status: 'paid', issue: monthsAgo(3), paid: monthsAgo(3, 20), items: [{ description: 'API development (hours)', quantity: 40, rate: 1800 }], taxRate: 0 },
    { client: 3, status: 'paid', issue: monthsAgo(2), paid: monthsAgo(2, 18), items: [{ description: 'E-commerce storefront', quantity: 1, rate: 95000 }], taxRate: 18 },
    { client: 0, status: 'paid', issue: monthsAgo(1), paid: monthsAgo(1, 26), items: [{ description: 'Maintenance retainer', quantity: 1, rate: 25000 }, { description: 'Performance audit', quantity: 1, rate: 12000 }], taxRate: 18 },
    { client: 4, status: 'paid', issue: monthsAgo(0, 2), paid: monthsAgo(0, 8), items: [{ description: 'Website redesign — phase 1', quantity: 1, rate: 70000 }], taxRate: 18 },
    // Outstanding
    { client: 2, status: 'sent', issue: daysFromNow(-10), due: daysFromNow(20), items: [{ description: 'Mobile app prototype', quantity: 1, rate: 85000 }], taxRate: 18 },
    { client: 1, status: 'sent', issue: daysFromNow(-5), due: daysFromNow(25), items: [{ description: 'Video editing (reels)', quantity: 8, rate: 3500 }], taxRate: 18 },
    // Overdue (sent, past due date)
    { client: 3, status: 'sent', issue: daysFromNow(-45), due: daysFromNow(-15), items: [{ description: 'SEO optimization sprint', quantity: 1, rate: 30000 }], taxRate: 18 },
    // Draft
    { client: 4, status: 'draft', issue: daysFromNow(0), due: daysFromNow(30), items: [{ description: 'Website redesign — phase 2', quantity: 1, rate: 80000 }], taxRate: 18 },
  ];

  let seq = 1;
  for (const inv of invoices) {
    const issue = inv.issue || new Date();
    await Invoice.create({
      owner: demo._id,
      client: clients[inv.client]._id,
      number: `INV-${issue.getFullYear()}-${String(seq++).padStart(4, '0')}`,
      status: inv.status,
      issueDate: issue,
      dueDate: inv.due || daysFromNow(30),
      items: inv.items,
      taxRate: inv.taxRate,
      paidAt: inv.paid,
      notes: 'Thank you for your business!',
    });
  }

  // A couple of clients for the free user (near their limit, to demo plan gating)
  await Client.create([
    { owner: freeUser._id, name: 'Local Bakery', email: 'hello@localbakery.com', company: 'Local Bakery' },
    { owner: freeUser._id, name: 'Yoga Studio', email: 'om@yogastudio.com', company: 'Zen Yoga' },
    { owner: freeUser._id, name: 'Book Cafe', email: 'read@bookcafe.com', company: 'Book Cafe' },
  ]);

  console.log('Seed complete.');
  console.log('  Admin: admin@invoiceflow.dev / admin123');
  console.log('  Demo (Pro, with data): demo@invoiceflow.dev / demo123');
  console.log('  Free user (at client limit): free@invoiceflow.dev / free123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
