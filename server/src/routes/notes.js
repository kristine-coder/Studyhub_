const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });
router.use(requireAuth);

async function requireMember(groupId, userId) {
  const { rows } = await query(
    `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  );
  return Boolean(rows[0]);
}

function mapNote(row) {
  return {
    id: row.id,
    groupId: row.group_id,
    title: row.title,
    body: row.body,
    createdBy: row.created_by,
    updatedBy: row.updated_by,
    updatedByName: row.updated_by_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.get('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const q = req.query.q?.trim();
  let rows;
  if (q) {
    const result = await query(
      `SELECT n.*, u.name AS updated_by_name
       FROM notes n
       JOIN users u ON u.id = n.updated_by
       WHERE n.group_id = $1
         AND to_tsvector('english', n.title || ' ' || n.body) @@ plainto_tsquery('english', $2)
       ORDER BY n.updated_at DESC`,
      [req.params.groupId, q]
    );
    rows = result.rows;
  } else {
    const result = await query(
      `SELECT n.*, u.name AS updated_by_name
       FROM notes n
       JOIN users u ON u.id = n.updated_by
       WHERE n.group_id = $1
       ORDER BY n.updated_at DESC`,
      [req.params.groupId]
    );
    rows = result.rows;
  }
  res.json({ notes: rows.map(mapNote) });
});

router.post('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { title, body = '' } = req.body || {};
  if (!title?.trim()) return res.status(400).json({ error: 'Title is required' });

  const { rows } = await query(
    `INSERT INTO notes (group_id, title, body, created_by, updated_by)
     VALUES ($1, $2, $3, $4, $4)
     RETURNING *`,
    [req.params.groupId, title.trim(), body, req.user.id]
  );
  const withName = await query(
    `SELECT n.*, u.name AS updated_by_name FROM notes n
     JOIN users u ON u.id = n.updated_by WHERE n.id = $1`,
    [rows[0].id]
  );
  res.status(201).json({ note: mapNote(withName.rows[0]) });
});

router.patch('/:noteId', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { title, body } = req.body || {};
  const { rows } = await query(
    `UPDATE notes SET
       title = COALESCE($1, title),
       body = COALESCE($2, body),
       updated_by = $3,
       updated_at = NOW()
     WHERE id = $4 AND group_id = $5
     RETURNING *`,
    [title?.trim() || null, body === undefined ? null : body, req.user.id, req.params.noteId, req.params.groupId]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Note not found' });
  const withName = await query(
    `SELECT n.*, u.name AS updated_by_name FROM notes n
     JOIN users u ON u.id = n.updated_by WHERE n.id = $1`,
    [rows[0].id]
  );
  res.json({ note: mapNote(withName.rows[0]) });
});

router.delete('/:noteId', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { rowCount } = await query(
    `DELETE FROM notes WHERE id = $1 AND group_id = $2`,
    [req.params.noteId, req.params.groupId]
  );
  if (!rowCount) return res.status(404).json({ error: 'Note not found' });
  res.json({ ok: true });
});

module.exports = router;
