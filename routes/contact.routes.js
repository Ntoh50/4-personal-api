'use strict';

const express = require('express');
const { badRequest } = require('../errors/HttpError');

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /contact
router.post('/', (req, res, next) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return next(badRequest('Request body must be a JSON object.'));
  }

  const { name, email, message } = body;
  const validationErrors = [];

  if (typeof name !== 'string' || !name.trim()) {
    validationErrors.push('name is required and must be a non-empty string.');
  }

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    validationErrors.push('email is required and must be a valid email address.');
  }

  if (typeof message !== 'string' || !message.trim()) {
    validationErrors.push('message is required and must be a non-empty string.');
  }

  if (validationErrors.length > 0) {
    return next(badRequest('Invalid contact form submission.', validationErrors));
  }

  // In a real app, save this to a database or send an email from here.
  const submission = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
    receivedAt: new Date().toISOString()
  };

  res.status(201).json({
    success: true,
    message: 'Contact form submitted successfully.',
    data: submission
  });
});

module.exports = router;
