
const express = require('express');

const {
  register,
  login,
  getMe
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const { restrictTo } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const {
  registerSchema,
  loginSchema
} = require('../validators/authValidator');

const { authLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

// Register
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  register
);

// Login
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  login
);

// Get current user
router.get('/me', protect, getMe);

// Temporary admin test route
router.get(
  '/admin-ping',
  protect,
  restrictTo('admin'),
  (req, res) => {
    res.status(200).json({
      status: 'success',
      message: 'Welcome Admin!'
    });
  }
);

module.exports = router;
