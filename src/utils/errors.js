/**
 * AppError is a custom Error class used to identify expected operational errors.
 * This separates known edge cases (like validation failure or missing resource) 
 * from unexpected programming bugs or server failures.
 */
class AppError extends Error {
  /**
   * @param {string} message - Descriptive error message
   * @param {number} statusCode - HTTP response code (e.g. 400, 404)
   */
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    // Set status to 'fail' for client errors (4xx) and 'error' for server errors (5xx)
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Flag to identify handled operational errors

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = {
  AppError,
};
