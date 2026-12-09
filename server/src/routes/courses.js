const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT c.id, c.name, c.code, c.created_at,
            COALESCE(json_agg(
              json_build_object('id', d.id, 'title', d.title, 'dueDate', d.due_date)
              ORDER BY d.due_date
            ) FILTER (WHERE d.id IS NOT NULL), '[]') AS deadlines
     FROM courses c
     LEFT JOIN deadlines d ON d.course_id = c.id
     WHERE c.user_id = $1
     GROUP BY c.id
     ORDER BY c.name`,
    [req.user.id]
  );
  res.json({
    courses: rows.map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      createdAt: c.created_at,
      deadlines: c.deadlines,
    })),
  });
});

router.post('/', async (req, res) => {
  const { name, code } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Course name is required' });
  const { rows } = await query(
    `INSERT INTO courses (user_id, name, code) VALUES ($1, $2, $3)
     RETURNING id, name, code, created_at`,
    [req.user.id, name.trim(), code?.trim() || null]
  );
  res.status(201).json({ course: { ...rows[0], deadlines: [] } });
});

router.patch('/:id', async (req, res) => {
  const { name, code } = req.body || {};
  const { rows } = await query(
    `UPDATE courses SET
       name = COALESCE($1, name),
       code = COALESCE($2, code),
       updated_at = NOW()
     WHERE id = $3 AND user_id = $4
     RETURNING id, name, code, created_at`,
    [name?.trim() || null, code === undefined ? null : code?.trim() || null, req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Course not found' });
  res.json({ course: rows[0] });
});

router.delete('/:id', async (req, res) => {
  const { rowCount } = await query(`DELETE FROM courses WHERE id = $1 AND user_id = $2`, [
    req.params.id,
    req.user.id,
  ]);
  if (!rowCount) return res.status(404).json({ error: 'Course not found' });
  res.json({ ok: true });
});

router.post('/:id/deadlines', async (req, res) => {
  const { title, dueDate } = req.body || {};
  if (!title?.trim() || !dueDate) {
    return res.status(400).json({ error: 'Title and due date are required' });
  }
  const course = await query(`SELECT id FROM courses WHERE id = $1 AND user_id = $2`, [
    req.params.id,
    req.user.id,
  ]);
  if (!course.rows[0]) return res.status(404).json({ error: 'Course not found' });

  const { rows } = await query(
    `INSERT INTO deadlines (course_id, title, due_date) VALUES ($1, $2, $3)
     RETURNING id, title, due_date AS "dueDate"`,
    [req.params.id, title.trim(), dueDate]
  );
  res.status(201).json({ deadline: rows[0] });
});

router.patch('/:courseId/deadlines/:deadlineId', async (req, res) => {
  const { title, dueDate } = req.body || {};
  const { rows } = await query(
    `UPDATE deadlines d SET
       title = COALESCE($1, d.title),
       due_date = COALESCE($2, d.due_date),
       updated_at = NOW()
     FROM courses c
     WHERE d.id = $3 AND d.course_id = c.id AND c.id = $4 AND c.user_id = $5
     RETURNING d.id, d.title, d.due_date AS "dueDate"`,
    [title?.trim() || null, dueDate || null, req.params.deadlineId, req.params.courseId, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Deadline not found' });
  res.json({ deadline: rows[0] });
});

router.delete('/:courseId/deadlines/:deadlineId', async (req, res) => {
  const { rowCount } = await query(
    `DELETE FROM deadlines d
     USING courses c
     WHERE d.id = $1 AND d.course_id = c.id AND c.id = $2 AND c.user_id = $3`,
    [req.params.deadlineId, req.params.courseId, req.user.id]
  );
  if (!rowCount) return res.status(404).json({ error: 'Deadline not found' });
  res.json({ ok: true });
});

module.exports = router;
