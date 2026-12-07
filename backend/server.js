const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: open in development; set CORS_ORIGIN (comma separated) to lock it down in production
const origins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()) : true;
app.use(cors({ origin: origins }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/analytics', require('./routes/analytics'));

// Health check (also tests the database connection)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ success: true, message: 'Drive Nest API is running', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ success: false, message: 'Database not reachable', error: err.message });
  }
});

// Unknown /api/... URL
app.use('/api', (req, res) => res.status(404).json({ success: false, message: 'Endpoint not found' }));

// Serve the built React app (frontend/dist) so ONE server hosts everything after deployment
const dist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  app.get('/', (req, res) => res.json({ success: true, message: 'Drive Nest API. Build the frontend (npm run build) to serve the website here.' }));
}

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ success: false, message: 'Internal server error', error: process.env.NODE_ENV === 'development' ? err.message : undefined });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Drive Nest running on http://localhost:${PORT}`);
  });
}

module.exports = app;
