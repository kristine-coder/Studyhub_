const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { sendEmail } = require('../services/email');

const router = express.Router();
router.use(requireAuth);

/** Dev/ops helper: stub due-soon emails for items due within 24 hours. */
router.post('/send-due-soon', async (req, res) => {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);

  const deadlines = await query(
    `SELECT u.email, u.name, d.title, d.due_date, COALESCE(p.due_soon, TRUE) AS notify
     FROM deadlines d
     JOIN courses c ON c.id = d.course_id
     JOIN users u ON u.id = c.user_id
     LEFT JOIN notification_prefs p ON p.user_id = u.id
     WHERE d.due_date BETWEEN $1 AND $2`,
    [today, tomorrow]
  );
  const tasks = await query(
    `SELECT u.email, u.name, t.title, t.due_date, COALESCE(p.due_soon, TRUE) AS notify
     FROM tasks t
     JOIN users u ON u.id = t.assignee_id
     LEFT JOIN notification_prefs p ON p.user_id = u.id
     WHERE t.due_date BETWEEN $1 AND $2 AND t.status <> 'Done'`,
    [today, tomorrow]
  );

  let sent = 0;
  for (const row of [...deadlines.rows, ...tasks.rows]) {
    if (!row.notify) continue;
    await sendEmail({
      to: row.email,
      subject: `Due soon: ${row.title}`,
      text: `Hi ${row.name},\n\n"${row.title}" is due on ${row.due_date}.\n`,
    });
    sent += 1;
  }
  res.json({ sent });
});


router.get('/prefs', async (req, res) => {
  const { rows } = await query(
    `SELECT task_assigned AS "taskAssigned",
            due_soon AS "dueSoon",
            meeting_updates AS "meetingUpdates"
     FROM notification_prefs WHERE user_id = $1`,
    [req.user.id]
  );
  if (!rows[0]) {
    await query(`INSERT INTO notification_prefs (user_id) VALUES ($1)`, [req.user.id]);
    return res.json({
      prefs: { taskAssigned: true, dueSoon: true, meetingUpdates: true },
    });
  }
  res.json({ prefs: rows[0] });
});

router.put('/prefs', async (req, res) => {
  const { taskAssigned, dueSoon, meetingUpdates } = req.body || {};
  const { rows } = await query(
    `INSERT INTO notification_prefs (user_id, task_assigned, due_soon, meeting_updates)
     VALUES ($1, COALESCE($2, TRUE), COALESCE($3, TRUE), COALESCE($4, TRUE))
     ON CONFLICT (user_id) DO UPDATE SET
       task_assigned = COALESCE($2, notification_prefs.task_assigned),
       due_soon = COALESCE($3, notification_prefs.due_soon),
       meeting_updates = COALESCE($4, notification_prefs.meeting_updates)
     RETURNING task_assigned AS "taskAssigned",
               due_soon AS "dueSoon",
               meeting_updates AS "meetingUpdates"`,
    [req.user.id, taskAssigned, dueSoon, meetingUpdates]
  );
  res.json({ prefs: rows[0] });
});

module.exports = router;
