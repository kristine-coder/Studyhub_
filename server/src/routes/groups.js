const express = require('express');
const { query, withClient } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { sendEmail } = require('../services/email');

const router = express.Router();
router.use(requireAuth);

async function isMember(groupId, userId) {
  const { rows } = await query(
    `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  );
  return rows[0] || null;
}

router.get('/', async (req, res) => {
  const { rows } = await query(
    `SELECT g.id, g.name, g.owner_id AS "ownerId", g.invite_token AS "inviteToken",
            gm.role, g.created_at AS "createdAt",
            (SELECT COUNT(*)::int FROM group_members m WHERE m.group_id = g.id) AS "memberCount"
     FROM groups g
     JOIN group_members gm ON gm.group_id = g.id AND gm.user_id = $1
     ORDER BY g.name`,
    [req.user.id]
  );
  res.json({ groups: rows });
});

router.post('/', async (req, res) => {
  const { name } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ error: 'Group name is required' });

  const group = await withClient(async (client) => {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO groups (name, owner_id) VALUES ($1, $2)
       RETURNING id, name, owner_id AS "ownerId", invite_token AS "inviteToken", created_at AS "createdAt"`,
      [name.trim(), req.user.id]
    );
    await client.query(
      `INSERT INTO group_members (group_id, user_id, role) VALUES ($1, $2, 'owner')`,
      [rows[0].id, req.user.id]
    );
    await client.query('COMMIT');
    return rows[0];
  });

  res.status(201).json({ group: { ...group, role: 'owner', memberCount: 1 } });
});

router.get('/:id', async (req, res) => {
  const membership = await isMember(req.params.id, req.user.id);
  if (!membership) return res.status(404).json({ error: 'Group not found' });

  const groupRes = await query(
    `SELECT id, name, owner_id AS "ownerId", invite_token AS "inviteToken", created_at AS "createdAt"
     FROM groups WHERE id = $1`,
    [req.params.id]
  );
  const membersRes = await query(
    `SELECT u.id, u.name, u.email, gm.role, gm.joined_at AS "joinedAt"
     FROM group_members gm
     JOIN users u ON u.id = gm.user_id
     WHERE gm.group_id = $1
     ORDER BY gm.role DESC, u.name`,
    [req.params.id]
  );
  const invitationsRes = await query(
    `SELECT id, email, status, created_at AS "createdAt"
     FROM invitations WHERE group_id = $1 ORDER BY created_at DESC`,
    [req.params.id]
  );

  res.json({
    group: {
      ...groupRes.rows[0],
      role: membership.role,
      members: membersRes.rows,
      invitations: invitationsRes.rows,
    },
  });
});

router.post('/:id/invitations', async (req, res) => {
  const membership = await isMember(req.params.id, req.user.id);
  if (!membership || membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the group owner can invite' });
  }
  const email = req.body?.email?.trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const group = await query(`SELECT name, invite_token FROM groups WHERE id = $1`, [req.params.id]);
  try {
    const { rows } = await query(
      `INSERT INTO invitations (group_id, email, invited_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (group_id, email) DO UPDATE SET status = 'pending'
       RETURNING id, email, status, created_at AS "createdAt"`,
      [req.params.id, email, req.user.id]
    );
    await sendEmail({
      to: email,
      subject: `Invitation to join ${group.rows[0].name} on StudyHub`,
      text: `You were invited to join "${group.rows[0].name}".\nJoin with token: ${group.rows[0].invite_token}\nOr open /groups/join?token=${group.rows[0].invite_token}\n`,
    });
    res.status(201).json({ invitation: rows[0] });
  } catch (err) {
    throw err;
  }
});

router.post('/join', async (req, res) => {
  const token = req.body?.token?.trim();
  if (!token) return res.status(400).json({ error: 'Invite token is required' });

  const { rows } = await query(
    `SELECT id, name FROM groups WHERE invite_token = $1`,
    [token]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Invalid invite link' });

  await query(
    `INSERT INTO group_members (group_id, user_id, role)
     VALUES ($1, $2, 'member')
     ON CONFLICT DO NOTHING`,
    [rows[0].id, req.user.id]
  );
  await query(
    `UPDATE invitations SET status = 'accepted'
     WHERE group_id = $1 AND email = $2 AND status = 'pending'`,
    [rows[0].id, req.user.email]
  );

  res.json({ group: { id: rows[0].id, name: rows[0].name } });
});

router.post('/:id/leave', async (req, res) => {
  const membership = await isMember(req.params.id, req.user.id);
  if (!membership) return res.status(404).json({ error: 'Group not found' });
  if (membership.role === 'owner') {
    return res.status(400).json({ error: 'Owner cannot leave; delete the group instead' });
  }
  await query(`DELETE FROM group_members WHERE group_id = $1 AND user_id = $2`, [
    req.params.id,
    req.user.id,
  ]);
  res.json({ ok: true });
});

router.delete('/:id/members/:userId', async (req, res) => {
  const membership = await isMember(req.params.id, req.user.id);
  if (!membership || membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the group owner can remove members' });
  }
  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: 'Owner cannot remove themselves' });
  }
  const { rowCount } = await query(
    `DELETE FROM group_members WHERE group_id = $1 AND user_id = $2`,
    [req.params.id, req.params.userId]
  );
  if (!rowCount) return res.status(404).json({ error: 'Member not found' });
  res.json({ ok: true });
});

router.delete('/:id', async (req, res) => {
  const membership = await isMember(req.params.id, req.user.id);
  if (!membership || membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the group owner can delete the group' });
  }
  await query(`DELETE FROM groups WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
});

module.exports = router;
