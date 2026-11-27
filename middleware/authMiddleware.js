
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('Not authenticated, please log in', 401);
  }

  const token = header.split(' ')[1];

  const decoded = jwt.verify(token, config.jwtSecret, {
    algorithms: ['HS256']
  });

  const user = await User.findById(decoded.id);

  if (!user || !user.isActive) {
    throw new AppError('Account no longer exists or is disabled', 401);
  }

  req.user = user;
  next();
});

module.exports = { protect };
