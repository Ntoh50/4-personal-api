'use strict';

const express = require('express');
const { about } = require('../data/profile');
const { skills } = require('../data/skills');
const { badRequest } = require('../errors/HttpError');

const router = express.Router();

// GET /search?q=javascript
router.get('/', (req, res, next) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  if (!q) {
    return next(
      badRequest('Query parameter "q" is required. Example: /search?q=javascript')
    );
  }

  if (q.length > 100) {
    return next(badRequest('Query parameter "q" must be 100 characters or fewer.'));
  }

  const needle = q.toLowerCase();
  const results = [];

  for (const skill of skills) {
    const searchableText = [
      skill.name,
      skill.category,
      skill.level,
      skill.description
    ]
      .join(' ')
      .toLowerCase();

    if (searchableText.includes(needle)) {
      results.push({
        type: 'skill',
        id: skill.id,
        title: skill.name,
        snippet: skill.description
      });
    }
  }

  const aboutText = [
    about.name,
    about.headline,
    about.summary,
    ...(about.interests || [])
  ]
    .join(' ')
    .toLowerCase();

  if (aboutText.includes(needle)) {
    results.push({
      type: 'about',
      id: about.id,
      title: about.name,
      snippet: about.headline
    });
  }

  res.json({
    success: true,
    data: {
      query: q,
      count: results.length,
      results
    }
  });
});

module.exports = router;
