const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoSanitize = require('express-mongo-sanitize');
const morgan = require('morgan');
const feedbackRoutes = require('./routes/feedbackRoutes');
const authRoutes = require('./routes/authRoutes');

const { generalLimiter } = require('./middleware/rateLimiters');
const healthRoutes = require('./routes/healthRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

// Security
app.use(helmet());

// Allow frontend to communicate with backend
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

// Log requests during development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Read JSON data
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Protect against MongoDB injection

app.use(mongoSanitize());

// Limit requests
app.use('/api', generalLimiter);
app.use('/api/feedback', feedbackRoutes);

// Routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
// Handle unknown routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// Global error handler
app.use(errorMiddleware);

module.exports = app;