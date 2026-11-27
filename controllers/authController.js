
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

// Register new student
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'student'
  });

  const token = generateToken(user._id);

  res.status(201).json({
    status: 'success',
    message: 'Account created successfully',
    token,
    data: {
      user
    }
  });
});

// Login user
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account is disabled', 401);
  }

  const token = generateToken(user._id);

  res.status(200).json({
    status: 'success',
    message: 'Logged in successfully',
    token,
    data: {
      user
    }
  });
});

// Get current logged-in user
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

module.exports = {
  register,
  login,
  getMe
};
