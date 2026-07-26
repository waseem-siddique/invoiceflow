// Local development entry — starts a long-running HTTP server.
// (On Vercel, api/index.js imports app.js directly instead.)
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`InvoiceFlow API running on http://localhost:${PORT}`));
});
