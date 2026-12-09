const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { validateCreateTask, STATUS } = require('../services/tasks');
const { sendEmail } = require('../services/email');

const router = express.Router({ mergeParams: true });
router.use(requireAuth);

async function requireMember(groupId, userId) {
  const { rows } = await query(
    `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  );
  return Boolean(rows[0]);
}

function mapTask(row) {
  return {
    id: row.id,
    groupId: row.group_id,
    title: row.title,
    description: row.description,
    dueDate: row.due_date,
    status: row.status,
    assigneeId: row.assignee_id,
    assigneeName: row.assignee_name || null,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.get('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { rows } = await query(
    `SELECT t.*, u.name AS assignee_name
     FROM tasks t
     LEFT JOIN users u ON u.id = t.assignee_id
     WHERE t.group_id = $1
     ORDER BY t.due_date NULLS LAST, t.created_at`,
    [req.params.groupId]
  );
  res.json({ tasks: rows.map(mapTask) });
});

router.post('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const { title, description = '', dueDate, assigneeId = null, confirmPastDueDate = false } = req.body || {};
  const today = new Date().toISOString().slice(0, 10);
  const validation = validateCreateTask({
    title,
    dueDate: dueDate || null,
    today,
    confirmPastDueDate,
  });
  if (!validation.ok) {
    return res.status(validation.needsConfirmation ? 409 : 400).json({
      error: validation.message,
      needsConfirmation: Boolean(validation.needsConfirmation),
    });
  }

  if (assigneeId) {
    const member = await query(
      `SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [req.params.groupId, assigneeId]
    );
    if (!member.rows[0]) {
      return res.status(400).json({ error: 'Assignee must be a group member' });
    }
  }

  const { rows } = await query(
    `INSERT INTO tasks (group_id, title, description, due_date, status, assignee_id, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      req.params.groupId,
      title.trim(),
      description || '',
      dueDate || null,
      STATUS.TODO,
      assigneeId || null,
      req.user.id,
    ]
  );

  if (assigneeId) {
    const prefs = await query(
      `SELECT u.email, u.name, p.task_assigned
       FROM users u
       LEFT JOIN notification_prefs p ON p.user_id = u.id
       WHERE u.id = $1`,
      [assigneeId]
    );
    if (prefs.rows[0]?.task_assigned !== false) {
      await sendEmail({
        to: prefs.rows[0].email,
        subject: `Task assigned: ${rows[0].title}`,
        text: `Hi ${prefs.rows[0].name},\n\nYou were assigned the task "${rows[0].title}".\n`,
      });
    }
  }

  const withName = await query(
    `SELECT t.*, u.name AS assignee_name FROM tasks t
     LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1`,
    [rows[0].id]
  );
  res.status(201).json({ task: mapTask(withName.rows[0]) });
});

router.patch('/:taskId', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const { title, description, dueDate, status, assigneeId } = req.body || {};
  if (status && !Object.values(STATUS).includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const { rows } = await query(
    `UPDATE tasks SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       due_date = COALESCE($3, due_date),
       status = COALESCE($4, status),
       assignee_id = CASE WHEN $5::boolean THEN $6::uuid ELSE assignee_id END,
       updated_at = NOW()
     WHERE id = $7 AND group_id = $8
     RETURNING *`,
    [
      title?.trim() || null,
      description === undefined ? null : description,
      dueDate === undefined ? null : dueDate,
      status || null,
      assigneeId !== undefined,
      assigneeId || null,
      req.params.taskId,
      req.params.groupId,
    ]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Task not found' });

  const withName = await query(
    `SELECT t.*, u.name AS assignee_name FROM tasks t
     LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1`,
    [rows[0].id]
  );
  res.json({ task: mapTask(withName.rows[0]) });
});

router.delete('/:taskId', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { rowCount } = await query(
    `DELETE FROM tasks WHERE id = $1 AND group_id = $2`,
    [req.params.taskId, req.params.groupId]
  );
  if (!rowCount) return res.status(404).json({ error: 'Task not found' });
  res.json({ ok: true });
});

module.exports = router;
