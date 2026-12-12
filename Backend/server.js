import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import adminRoutes from './src/routes/adminRoutes.js';
import leadRoutes from './src/routes/leadRoutes.js';
import meetingRoutes from './src/routes/meetingRoutes.js';
import serviceRoutes from './src/routes/serviceRoutes.js';
import portfolioRoutes from './src/routes/portfolioRoutes.js';
import categoryRoutes from './src/routes/categoryRoutes.js';
import { startMeetingReminderScheduler } from './src/services/meetingReminderService.js';

// Load environment variables
dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Connect to MongoDB initially
connectDB();

const DB_EXEMPT_PATHS = new Set([
  '/api/health',
  '/api/leads/verify-challenge',
  '/api/meetings/verify-challenge',
]);

// Middleware to ensure DB connection is ready before hitting database-backed routes
app.use('/api', async (req, res, next) => {
  const fullPath = `/api${req.path === '/' ? '' : req.path}`;
  if (DB_EXEMPT_PATHS.has(fullPath)) {
    return next();
  }

  try {
    await connectDB();
  } catch (err) {
    console.error('[DB Middleware Error]:', err.message);
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database connection is unavailable. If running locally, check that your current IP address is whitelisted in MongoDB Atlas Network Access.',
    });
  }

  next();
});

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.indexOf(origin) !== -1 ||
        origin.startsWith('http://localhost:') ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive for preview branches
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger
app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// Root & health check endpoints
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Gen-Vaani Backend API',
    health: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Gen-Vaani Backend API',
    environment: process.env.VERCEL ? 'vercel-serverless' : 'standalone',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/admin', adminRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/portfolio', portfolioRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[API Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// Only listen on port when running standalone/locally (Vercel manages execution via serverless handler)
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Gen-Vaani Backend server running on http://localhost:${PORT}`);
    console.log(`📡 Admin API ready at http://localhost:${PORT}/api/admin`);
    startMeetingReminderScheduler();
  });
}

export default app;
