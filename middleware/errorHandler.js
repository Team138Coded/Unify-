// Central error handler. Never leaks stack traces or driver internals in production.
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';
  let errors;

  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    errors = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));
    message = errors[0]?.message || 'Validation failed';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = field ? `That ${field} is already registered` : 'That value is already in use';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Each image must be 5 MB or smaller';
  } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    message = 'Too many files uploaded';
  }

  // 5xx responses are logged for operators but sanitized for clients.
  if (statusCode >= 500) {
    if (process.env.NODE_ENV !== 'test') console.error('[error]', err);
    message = 'Something went wrong. Please try again later.';
  }

  res.status(statusCode).json({
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && err.stack && { stack: err.stack }),
  });
};

module.exports = errorHandler;
