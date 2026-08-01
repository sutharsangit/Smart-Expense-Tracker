const { AppError } = require('../utils/errors');

/**
 * Global Express error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = err.status || 'error';

  // If the error is a predicted operational error, return the custom message
  if (err.isOperational) {
    return res.status(statusCode).json({
      status,
      message: err.message,
    });
  }

  // Otherwise, log unexpected system crashes for developers and send a generic response
  console.error('UNEXPECTED ERROR 💥:', err);

  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong on the server.',
  });
};

module.exports = errorHandler;
