import mongoose from 'mongoose';

let connPromise = null;

// Cached connection — safe to call on every request (serverless-friendly)
export function connectDB() {
  if (!connPromise) {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/invoiceflow';
    connPromise = mongoose
      .connect(uri)
      .then((m) => {
        console.log(`MongoDB connected: ${m.connection.host}/${m.connection.name}`);
        return m;
      })
      .catch((err) => {
        connPromise = null; // allow retry on next request
        console.error('MongoDB connection failed:', err.message);
        throw err;
      });
  }
  return connPromise;
}
