'use strict';

// Logs one line per request after the response finishes, so the status code is known.
// Set NODE_ENV=test to keep automated test output clean.
function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const timestamp = new Date().toISOString();
    const userAgent = req.get('user-agent') || '-';

    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ` +
        `${durationMs.toFixed(1)}ms ip=${req.ip} ua="${userAgent}"`
    );
  });

  next();
}

module.exports = requestLogger;
