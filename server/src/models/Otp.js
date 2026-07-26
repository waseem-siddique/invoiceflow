import mongoose from 'mongoose';
import crypto from 'crypto';

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    codeHash: { type: String, required: true },
    purpose: { type: String, enum: ['signup', 'login', 'password'], required: true },
    // For signup: the pending registration data (password already bcrypt-hashed)
    payload: { type: Object },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// Mongo auto-deletes expired OTP documents
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

otpSchema.statics.hashCode = function (code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
};

otpSchema.statics.generateCode = function () {
  return String(crypto.randomInt(100000, 1000000)); // 6 digits
};

export default mongoose.model('Otp', otpSchema);
