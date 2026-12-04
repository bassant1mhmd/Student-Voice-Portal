
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Duplicate email or other unique value (SQL Server error numbers)
  if (err.number === 2627 || err.number === 2601) {
    statusCode = 409;
    message = 'This value already exists';
  }

  // Invalid JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }

  // Expired JWT
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
  }

  // Do not show internal error details to users
  if (statusCode === 500) {
    console.error(err);
    message = 'Internal Server Error';
  }

  const response = {
    success: false,
    message
  };

  // Include validation details if available
  if (err.errors) {
    response.errors = err.errors;
  }

  // Show error details only during development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
