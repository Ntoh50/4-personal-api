'use strict';

const { HttpError } = require('../errors/HttpError');

// Placed after all routers: if no router answered, forward a 404 to errorHandler.
function notFound(req, res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
