require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const logger = require('./config/logger');

const authRoutes = require('./modules/auth/auth.routes');
const availabilityRoutes = require('./modules/availability/availability.routes');
const usersRoutes = require('./modules/users/users.routes');
const callsRoutes = require('./modules/calls/calls.routes');
const recommendationRoutes = require('./modules/recommendations/recommendation.routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts. Try again later.' }
}));

app.use(rateLimit({ windowMs: 60 * 1000, max: 200 }));

// Middleware
app.use(compression());
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Root landing route
app.get('/', (req, res) => res.json({ success: true, message: 'MentorQue backend is running', api: '/api' }));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API base route (supports /api and /api/)
app.get(['/api', '/api/'], (req, res) => res.json({
  success: true,
  message: 'MentorQue API is running',
  routes: ['/api/auth', '/api/availability', '/api/users', '/api/calls', '/api/recommendations'],
}));

// Favicon fallback
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/calls', callsRoutes);
app.use('/api/recommendations', recommendationRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => logger.info(`🚀 MentorQue backend running on port ${PORT}`));

module.exports = app;
