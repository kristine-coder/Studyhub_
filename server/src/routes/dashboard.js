const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const { courseId, groupId } = req.query;
  const today = new Date();
  const in48h = new Date(today.getTime() + 48 * 60 * 60 * 1000);

  const deadlines = await query(
    `SELECT d.id, d.title, d.due_date AS "dueDate", c.id AS "courseId", c.name AS "courseName", 'deadline' AS kind
     FROM deadlines d
     JOIN courses c ON c.id = d.course_id
     WHERE c.user_id = $1
       AND ($2::uuid IS NULL OR c.id = $2)
     ORDER BY d.due_date`,
    [req.user.id, courseId || null]
  );

  const tasks = await query(
    `SELECT t.id, t.title, t.due_date AS "dueDate", t.status, t.group_id AS "groupId",
            g.name AS "groupName", 'task' AS kind
     FROM tasks t
     JOIN groups g ON g.id = t.group_id
     JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = $1
     WHERE t.status <> 'Done'
       AND (t.assignee_id = $1 OR t.assignee_id IS NULL)
       AND ($2::uuid IS NULL OR t.group_id = $2)
     ORDER BY t.due_date NULLS LAST`,
    [req.user.id, groupId || null]
  );

  function decorate(item) {
    const due = item.dueDate ? new Date(item.dueDate) : null;
    let highlight = null;
    if (due) {
      const dueDay = new Date(due.toISOString().slice(0, 10));
      const todayDay = new Date(today.toISOString().slice(0, 10));
      if (dueDay < todayDay) highlight = 'overdue';
      else if (due <= in48h) highlight = 'due-soon';
    }
    return { ...item, highlight };
  }

  const items = [...deadlines.rows.map(decorate), ...tasks.rows.map(decorate)].sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return String(a.dueDate).localeCompare(String(b.dueDate));
  });

  res.json({ items, filters: { courseId: courseId || null, groupId: groupId || null } });
});

module.exports = router;
