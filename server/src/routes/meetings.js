const express = require('express');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { findCommonTimes, RESPONSE } = require('../services/meetings');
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

router.get('/common-times', async (req, res) => {
  const groupId = req.params.groupId;
  if (!(await requireMember(groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const members = await query(
    `SELECT user_id FROM group_members WHERE group_id = $1`,
    [groupId]
  );
  const memberIds = members.rows.map((r) => r.user_id);

  const slots = await query(
    `SELECT user_id, slot_start FROM availability_slots
     WHERE user_id = ANY($1::uuid[])`,
    [memberIds]
  );

  const availabilityByUser = new Map();
  for (const row of slots.rows) {
    const key = row.slot_start.toISOString();
    if (!availabilityByUser.has(row.user_id)) availabilityByUser.set(row.user_id, new Set());
    availabilityByUser.get(row.user_id).add(key);
  }

  const result = findCommonTimes(memberIds, availabilityByUser);
  res.json(result);
});

router.get('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const meetings = await query(
    `SELECT m.id, m.title, m.starts_at AS "startsAt", m.place_or_link AS "placeOrLink",
            m.created_by AS "createdBy", m.created_at AS "createdAt"
     FROM meetings m WHERE m.group_id = $1
     ORDER BY m.starts_at`,
    [req.params.groupId]
  );
  const responses = await query(
    `SELECT mr.meeting_id, mr.user_id, mr.response, u.name
     FROM meeting_responses mr
     JOIN users u ON u.id = mr.user_id
     JOIN meetings m ON m.id = mr.meeting_id
     WHERE m.group_id = $1`,
    [req.params.groupId]
  );
  const byMeeting = new Map();
  for (const r of responses.rows) {
    if (!byMeeting.has(r.meeting_id)) byMeeting.set(r.meeting_id, []);
    byMeeting.get(r.meeting_id).push({
      userId: r.user_id,
      name: r.name,
      response: r.response,
    });
  }
  res.json({
    meetings: meetings.rows.map((m) => ({
      ...m,
      responses: byMeeting.get(m.id) || [],
    })),
  });
});

router.post('/', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const { title, startsAt, placeOrLink = '' } = req.body || {};
  if (!title?.trim() || !startsAt) {
    return res.status(400).json({ error: 'Title and start time are required' });
  }

  const { rows } = await query(
    `INSERT INTO meetings (group_id, title, starts_at, place_or_link, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, title, starts_at AS "startsAt", place_or_link AS "placeOrLink",
               created_by AS "createdBy", created_at AS "createdAt"`,
    [req.params.groupId, title.trim(), startsAt, placeOrLink, req.user.id]
  );
  const meeting = rows[0];

  const members = await query(
    `SELECT u.id, u.email, u.name, COALESCE(p.meeting_updates, TRUE) AS notify
     FROM group_members gm
     JOIN users u ON u.id = gm.user_id
     LEFT JOIN notification_prefs p ON p.user_id = u.id
     WHERE gm.group_id = $1`,
    [req.params.groupId]
  );

  for (const member of members.rows) {
    await query(
      `INSERT INTO meeting_responses (meeting_id, user_id, response)
       VALUES ($1, $2, $3)`,
      [meeting.id, member.id, RESPONSE.NONE]
    );
    if (member.notify) {
      await sendEmail({
        to: member.email,
        subject: `Meeting scheduled: ${meeting.title}`,
        text: `Hi ${member.name},\n\nA meeting "${meeting.title}" was scheduled for ${meeting.startsAt}.\nPlace/link: ${placeOrLink || 'n/a'}\n`,
      });
    }
  }

  res.status(201).json({
    meeting: {
      ...meeting,
      responses: members.rows.map((m) => ({
        userId: m.id,
        name: m.name,
        response: RESPONSE.NONE,
      })),
    },
  });
});

router.post('/:meetingId/respond', async (req, res) => {
  if (!(await requireMember(req.params.groupId, req.user.id))) {
    return res.status(404).json({ error: 'Group not found' });
  }
  const accepts = Boolean(req.body?.accepts);
  const response = accepts ? RESPONSE.ACCEPTED : RESPONSE.DECLINED;
  const { rows } = await query(
    `UPDATE meeting_responses SET response = $1
     WHERE meeting_id = $2 AND user_id = $3
     RETURNING meeting_id AS "meetingId", user_id AS "userId", response`,
    [response, req.params.meetingId, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Meeting not found' });
  res.json({ response: rows[0] });
});

module.exports = router;
