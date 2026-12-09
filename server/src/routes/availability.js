const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT id, slot_start AS "slotStart", slot_end AS "slotEnd", label
     FROM availability_slots
     WHERE user_id = $1
     ORDER BY slot_start`,
    [req.user.id]
  );
  res.json({ slots: rows });
});

router.put('/', async (req, res) => {
  const slots = Array.isArray(req.body?.slots) ? req.body.slots : [];
  await query(`DELETE FROM availability_slots WHERE user_id = $1`, [req.user.id]);
  const saved = [];
  for (const slot of slots) {
    if (!slot.slotStart || !slot.slotEnd) continue;
    const { rows } = await query(
      `INSERT INTO availability_slots (user_id, slot_start, slot_end, label)
       VALUES ($1, $2, $3, $4)
       RETURNING id, slot_start AS "slotStart", slot_end AS "slotEnd", label`,
      [req.user.id, slot.slotStart, slot.slotEnd, slot.label || null]
    );
    saved.push(rows[0]);
  }
  res.json({ slots: saved });
});

module.exports = router;
