'use strict';

const express = require('express');
const { skills } = require('../data/skills');
const { HttpError, badRequest } = require('../errors/HttpError');

const router = express.Router();

// GET /skills
router.get('/', (req, res) => {
  res.json({
    success: true,
    count: skills.length,
    data: skills
  });
});

// GET /skills/:id
router.get('/:id', (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return next(badRequest('Skill id must be a positive integer.'));
  }

  const skill = skills.find((item) => item.id === id);

  if (!skill) {
    return next(new HttpError(404, `Skill with id ${id} was not found.`));
  }

  res.json({
    success: true,
    data: skill
  });
});

module.exports = router;
