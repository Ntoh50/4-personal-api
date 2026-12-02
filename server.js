'use strict';

const express = require('express');

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const aboutRoutes = require('./routes/about.routes');
const skillsRoutes = require('./routes/skills.routes');
const contactRoutes = require('./routes/contact.routes');
const searchRoutes = require('./routes/search.routes');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Hide the "X-Powered-By: Express" header (small security hardening step).
app.disable('x-powered-by');

// 1. Log first, so even JSON-parsing errors are logged.
// 2. Parse JSON bodies for POST /contact.
// 3. Mount routers (each router owns its own endpoints).
// 4. Catch unmatched routes with notFound.
// 5. Convert every forwarded error into a JSON response with errorHandler.
app.use(requestLogger);
app.use(express.json({ limit: '16kb' }));

app.use('/about', aboutRoutes);
app.use('/skills', skillsRoutes);
app.use('/contact', contactRoutes);
app.use('/search', searchRoutes);

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Personal Information API running at http://localhost:${PORT}`);
  });
}

// Exporting app makes it possible to test the API without starting a separate process.
module.exports = app;
