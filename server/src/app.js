import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import clientRoutes from './routes/clients.js';
import invoiceRoutes from './routes/invoices.js';
import dashboardRoutes from './routes/dashboard.js';
import billingRoutes from './routes/billing.js';
import adminRoutes from './routes/admin.js';

dotenv.config();

// Normalize env vars — values set via CLI pipes can carry stray whitespace/newlines
for (const key of ['CLIENT_URL', 'JWT_SECRET', 'MONGO_URI', 'EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS']) {
  if (process.env[key]) process.env[key] = process.env[key].trim();
}

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'InvoiceFlow API' }));

// Ensure the DB is connected before handling any request.
// connectDB caches its promise, so this is a no-op after the first call
// (required for serverless platforms like Vercel where there is no startup phase).
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

export default app;
