require('dotenv').config(); // Must be at the very top
const express = require('express');
const cors = require('cors');
const checkApiKey = require('./middleware/authKey');

const app = express();

// 1. Parse ALLOWED_ORIGIN into an array and reply with only the matching origin
const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, mobile apps)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
}));

// Parse incoming JSON bodies
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// 2. Public health check (no API key needed)
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

// 3. Apply API key check to ALL /api routes below this line
app.use('/api', checkApiKey);

// Mount routes (students first so the table exists before fees foreign key)
const studentRoutes = require('./routes/students');
const feeRoutes = require('./routes/fee');
const mailRoutes = require('./routes/mail');
const uploadRoutes = require('./routes/uploads');

app.use('/api/students', studentRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/uploads', uploadRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route not found: ${req.method}${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({
    status: 'error',
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});