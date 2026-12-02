'use strict';

const express = require('express');
const { about } = require('../data/profile');

const router = express.Router();

// GET /about
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: about
  });
});

module.exports = router;
