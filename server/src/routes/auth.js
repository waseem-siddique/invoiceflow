import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Otp from '../models/Otp.js';
import { sendOtpEmail } from '../utils/mailer.js';
import { validatePassword } from '../utils/passwordPolicy.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function issueOtp(email, purpose, payload) {
  await Otp.deleteMany({ email, purpose });
  const code = Otp.generateCode();
  await Otp.create({
    email,
    purpose,
    payload,
    codeHash: Otp.hashCode(code),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });
  const mail = await sendOtpEmail(email, code, purpose);
  // In dev without SMTP, surface the code so the UI can display it
  return mail.dev ? code : null;
}

// POST /api/auth/register — step 1: validate & send OTP to email
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, company } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    const policyError = validatePassword(password);
    if (policyError) return res.status(400).json({ message: policyError });
    const normEmail = email.toLowerCase().trim();
    const exists = await User.findOne({ email: normEmail });
    if (exists) return res.status(409).json({ message: 'An account with this email already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const devCode = await issueOtp(normEmail, 'signup', { name, company: company || '', passwordHash });
    res.json({ otpRequired: true, message: `We've sent a 6-digit code to ${normEmail}`, ...(devCode && { devCode }) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login — step 1: verify credentials & send OTP
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const normEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.active) return res.status(403).json({ message: 'Account is deactivated' });

    const devCode = await issueOtp(normEmail, 'login');
    res.json({ otpRequired: true, message: `We've sent a 6-digit code to ${normEmail}`, ...(devCode && { devCode }) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/verify-otp — step 2: { email, code, purpose }
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { email, code, purpose } = req.body;
    if (!email || !code || !['signup', 'login', 'password'].includes(purpose)) {
      return res.status(400).json({ message: 'Email, code and purpose are required' });
    }
    const normEmail = email.toLowerCase().trim();
    const otp = await Otp.findOne({ email: normEmail, purpose });
    if (!otp || otp.expiresAt < new Date()) {
      return res.status(400).json({ message: 'Code expired or not found. Request a new one.' });
    }
    if (otp.attempts >= MAX_ATTEMPTS) {
      await otp.deleteOne();
      return res.status(429).json({ message: 'Too many attempts. Request a new code.' });
    }
    if (otp.codeHash !== Otp.hashCode(String(code).trim())) {
      otp.attempts += 1;
      await otp.save();
      return res.status(400).json({ message: `Incorrect code. ${MAX_ATTEMPTS - otp.attempts} attempt(s) left.` });
    }

    let user;
    if (purpose === 'signup') {
      const exists = await User.findOne({ email: normEmail });
      if (exists) {
        await otp.deleteOne();
        return res.status(409).json({ message: 'An account with this email already exists' });
      }
      // Password was hashed at step 1 — flag the model to skip re-hashing
      user = new User({
        name: otp.payload.name,
        email: normEmail,
        company: otp.payload.company,
        password: otp.payload.passwordHash,
      });
      user.$skipPasswordHash = true;
      await user.save();
    } else if (purpose === 'password') {
      user = await User.findOne({ email: normEmail });
      if (!user || !user.active) return res.status(401).json({ message: 'Account not found or deactivated' });
      user.password = otp.payload.passwordHash; // already bcrypt-hashed at step 1
      user.$skipPasswordHash = true;
      await user.save();
      await otp.deleteOne();
      return res.json({ message: 'Password updated successfully' });
    } else {
      user = await User.findOne({ email: normEmail });
      if (!user || !user.active) return res.status(401).json({ message: 'Account not found or deactivated' });
    }

    await otp.deleteOne();
    res.json({ token: signToken(user), user: user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/resend-otp — { email, purpose }
router.post('/resend-otp', async (req, res, next) => {
  try {
    const { email, purpose } = req.body;
    if (!email || !['signup', 'login', 'password'].includes(purpose)) {
      return res.status(400).json({ message: 'Email and purpose are required' });
    }
    const normEmail = email.toLowerCase().trim();
    const existing = await Otp.findOne({ email: normEmail, purpose });
    if (!existing) {
      return res.status(400).json({ message: 'No pending verification for this email. Start again.' });
    }
    const code = Otp.generateCode();
    existing.codeHash = Otp.hashCode(code);
    existing.attempts = 0;
    existing.expiresAt = new Date(Date.now() + OTP_TTL_MS);
    await existing.save();
    const mail = await sendOtpEmail(normEmail, code, purpose);
    res.json({ message: `A new code was sent to ${normEmail}`, ...(mail.dev && { devCode: code }) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

// POST /api/auth/change-password — step 1: verify current password, then email an OTP
router.post('/change-password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }
    const policyError = validatePassword(newPassword);
    if (policyError) return res.status(400).json({ message: policyError });

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const devCode = await issueOtp(user.email, 'password', { passwordHash });
    res.json({
      otpRequired: true,
      message: `We've sent a 6-digit code to ${user.email} to confirm the change`,
      ...(devCode && { devCode }),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/me  (update profile)
router.put('/me', protect, async (req, res, next) => {
  try {
    const { name, company } = req.body;
    if (name !== undefined) req.user.name = name;
    if (company !== undefined) req.user.company = company;
    await req.user.save();
    res.json({ user: req.user.toSafeJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
