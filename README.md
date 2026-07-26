# InvoiceFlow — Invoicing & Client Billing SaaS (MERN)

A full-stack SaaS application for freelancers and small businesses to manage clients, create and track invoices, and monitor revenue — built as a CSE final year major project.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, Recharts, React Router 6, Axios, lucide-react icons |
| Backend | Node.js, Express 4, JWT auth, bcryptjs |
| Database | MongoDB with Mongoose 8 |

## Features

- **Authentication** — JWT-based register/login, bcrypt password hashing, protected routes
- **Email OTP verification** — 6-digit one-time codes (Nodemailer) required for both signup and login; hashed codes, 10-minute expiry, 5-attempt limit, resend with cooldown. Without SMTP configured in dev, the code is shown in the UI/console instead
- **Role-based access control** — `user` vs `admin` roles; admin panel with user management (activate/deactivate accounts, platform stats)
- **Clients** — full CRUD with search, scoped per user (multi-tenant data isolation)
- **Invoices** — line items, auto-numbering (`INV-2026-0001`), tax calculation, statuses (draft → sent → paid, auto-computed **overdue**), printable/PDF invoice view
- **Dashboard analytics** — revenue/outstanding/overdue stat cards, 6-month revenue area chart, invoice status donut chart (Recharts)
- **SaaS plan tiers** — Free plan (3 clients, 10 invoices) vs Pro (unlimited), server-side quota enforcement, mock checkout upgrade flow

## Project structure

```
invoiceflow/
├── server/           # Express API
│   └── src/
│       ├── index.js          # App entry
│       ├── config/db.js      # Mongo connection
│       ├── models/           # User, Client, Invoice (Mongoose)
│       ├── middleware/       # JWT auth, admin guard, plan limits
│       ├── routes/           # auth, clients, invoices, dashboard, billing, admin
│       └── utils/seed.js     # Demo data seeder
└── client/           # React SPA (Vite)
    └── src/
        ├── api/              # Axios instance with JWT interceptor
        ├── context/          # AuthContext
        ├── components/       # Layout, Modal, StatCard, StatusBadge
        └── pages/            # Dashboard, Clients, Invoices, Billing, Admin…
```

## Running locally

Prerequisites: Node.js 18+, MongoDB running on `localhost:27017`.

```bash
# 1. Backend
cd server
npm install
npm run seed      # optional: loads demo accounts + sample data
npm run dev       # API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev       # App on http://localhost:5173
```

### Demo accounts (local development only — never seeded in production)

| Account | Email | Password | Notes |
|---|---|---|---|
| Demo (Pro) | demo@invoiceflow.dev | demo123 | Pro user with 5 clients & 10 invoices |
| Free user | free@invoiceflow.dev | free123 | At the free-plan client limit (demos gating) |
| Admin | admin@invoiceflow.dev | admin123 | Access to the admin panel |

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register, /login | Step 1: validate & email an OTP |
| POST | /api/auth/verify-otp, /resend-otp | Step 2: exchange code for JWT |
| GET/PUT | /api/auth/me | Current user profile |
| CRUD | /api/clients | Clients (search, per-user scope) |
| CRUD | /api/invoices | Invoices + PATCH /:id/status |
| GET | /api/dashboard | Aggregated stats & chart data |
| GET/POST | /api/billing/plans, /upgrade, /downgrade | Plan management (mock checkout) |
| GET/PATCH | /api/admin/users, /stats | Admin-only user management |

## Deploying to Vercel

The repo is Vercel-ready: `client/` builds as a static site, and the whole Express API runs as one serverless function via `api/index.js` (see `vercel.json`).

1. `npx vercel --prod` from the repo root (CLI must be logged in)
2. In the Vercel dashboard → Project → Settings → Environment Variables, set:
   - `MONGO_URI` — a MongoDB Atlas connection string (local MongoDB is not reachable from Vercel). Free tier: https://www.mongodb.com/cloud/atlas
   - `JWT_SECRET` — any long random string
   - `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` — SMTP for OTP emails (e.g. Gmail App Password with `smtp.gmail.com:587`, or Brevo free tier). **Required in production** — without SMTP the API refuses to issue OTPs
3. Redeploy (`npx vercel --prod`) so the function picks up the env vars

## Email (OTP) configuration

| Variable | Example |
|---|---|
| EMAIL_HOST | smtp.gmail.com |
| EMAIL_PORT | 587 |
| EMAIL_USER | yourgmail@gmail.com |
| EMAIL_PASS | a Gmail App Password (Google Account → Security → 2-Step Verification → App passwords) |
| EMAIL_FROM | "InvoiceFlow <yourgmail@gmail.com>" |

Left blank in local dev, OTP codes are printed to the API console and shown in the UI ("Dev mode") instead of being emailed.

---

Developed by **Mohammed Waseem Siddique** · [GitHub](https://github.com/waseem-siddique/) · [LinkedIn](https://www.linkedin.com/in/waseemop/)
