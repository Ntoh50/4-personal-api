'use strict';

const { HttpError } = require('../errors/HttpError');

// Express recognises error middleware by its FOUR parameters: (err, req, res, next).
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = Number(err.status || err.statusCode) || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details;

  // Body-parser throws a SyntaxError for malformed JSON. Turn it into a friendly 400.
  if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body.';
    details = undefined;
  }

  if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large.';
    details = undefined;
  }

  // Never trust a custom status outside the HTTP error range.
  if (status < 400 || status > 599) {
    status = 500;
  }

  const isServerError = status >= 500;

  if (isServerError) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}`, err);
    message = 'Internal Server Error';
    details = undefined;
  } else {
    console.warn(`[WARN] ${status} ${req.method} ${req.originalUrl}: ${message}`);
  }

  const body = {
    success: false,
    error: {
      status,
      message
    }
  };

  if (details !== undefined) {
    body.error.details = details;
  }

  // Stack traces help while developing but must never be exposed in production.
  if (isServerError && process.env.NODE_ENV === 'development' && err.stack) {
    body.error.stack = err.stack;
  }

  res.status(status).json(body);
}

module.exports = errorHandler;
