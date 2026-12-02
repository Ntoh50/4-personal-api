'use strict';

// A small custom error class lets every route describe an HTTP problem cleanly.
class HttpError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = statusCode;
    this.statusCode = statusCode;

    if (details !== undefined) {
      this.details = details;
    }

    Error.captureStackTrace?.(this, HttpError);
  }
}

function badRequest(message, details) {
  return new HttpError(400, message, details);
}

function notFound(message, details) {
  return new HttpError(404, message, details);
}

module.exports = { HttpError, badRequest, notFound };
