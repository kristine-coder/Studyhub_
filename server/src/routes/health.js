const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    const result = await query('SELECT 1 AS ok');
    res.json({
      status: 'ok',
      database: result.rows[0].ok === 1 ? 'up' : 'unknown',
      time: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'down', error: err.message });
  }
});

module.exports = router;
