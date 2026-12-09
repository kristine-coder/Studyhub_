const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function icsEscape(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function toIcsDate(dateLike) {
  const d = new Date(dateLike);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

router.get('/export.ics', async (req, res) => {
  const deadlines = await query(
    `SELECT d.title, d.due_date, c.name AS course_name
     FROM deadlines d
     JOIN courses c ON c.id = d.course_id
     WHERE c.user_id = $1`,
    [req.user.id]
  );
  const tasks = await query(
    `SELECT t.title, t.due_date, g.name AS group_name
     FROM tasks t
     JOIN group_members gm ON gm.group_id = t.group_id AND gm.user_id = $1
     JOIN groups g ON g.id = t.group_id
     WHERE t.due_date IS NOT NULL AND t.status <> 'Done'`,
    [req.user.id]
  );
  const meetings = await query(
    `SELECT m.title, m.starts_at, m.place_or_link, g.name AS group_name
     FROM meetings m
     JOIN group_members gm ON gm.group_id = m.group_id AND gm.user_id = $1
     JOIN groups g ON g.id = m.group_id`,
    [req.user.id]
  );

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//StudyHub//EN',
    'CALSCALE:GREGORIAN',
  ];

  for (const d of deadlines.rows) {
    const day = String(d.due_date).slice(0, 10).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:deadline-${day}-${icsEscape(d.title)}@studyhub`,
      `DTSTART;VALUE=DATE:${day}`,
      `SUMMARY:${icsEscape(`${d.course_name}: ${d.title}`)}`,
      'END:VEVENT'
    );
  }
  for (const t of tasks.rows) {
    const day = String(t.due_date).slice(0, 10).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:task-${day}-${icsEscape(t.title)}@studyhub`,
      `DTSTART;VALUE=DATE:${day}`,
      `SUMMARY:${icsEscape(`${t.group_name}: ${t.title}`)}`,
      'END:VEVENT'
    );
  }
  for (const m of meetings.rows) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:meeting-${toIcsDate(m.starts_at)}-${icsEscape(m.title)}@studyhub`,
      `DTSTART:${toIcsDate(m.starts_at)}`,
      `SUMMARY:${icsEscape(`${m.group_name}: ${m.title}`)}`,
      `LOCATION:${icsEscape(m.place_or_link)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="studyhub.ics"');
  res.send(lines.join('\r\n'));
});

module.exports = router;
