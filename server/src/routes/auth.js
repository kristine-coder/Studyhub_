const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { query } = require('../db');
const { sendEmail } = require('../services/email');
const {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
} = require('../middleware/auth');

const router = express.Router();

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    emailConfirmed: row.email_confirmed,
  };
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
    return res.status(400).json({
      error: 'Name, email and a password of at least 8 characters are required',
    });
  }

  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash, email_confirmed)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id, name, email, email_confirmed`,
      [name.trim(), email.trim().toLowerCase(), hash]
    );
    const user = rows[0];
    await query(
      `INSERT INTO notification_prefs (user_id) VALUES ($1) ON CONFLICT DO NOTHING`,
      [user.id]
    );
    await sendEmail({
      to: user.email,
      subject: 'Welcome to StudyHub',
      text: `Hi ${user.name},\n\nYour StudyHub account is ready. You can log in and start organizing group work.\n`,
    });
    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const { rows } = await query(
    `SELECT id, name, email, email_confirmed, password_hash FROM users WHERE email = $1`,
    [email.trim().toLowerCase()]
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = signToken(user);
  setAuthCookie(res, token);
  return res.json({ user: publicUser(user) });
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT id, name, email, email_confirmed FROM users WHERE id = $1`,
    [req.user.id]
  );
  if (!rows[0]) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: publicUser(rows[0]) });
});

router.patch('/me', requireAuth, async (req, res) => {
  const { name, email } = req.body || {};
  if (!name?.trim() && !email?.trim()) {
    return res.status(400).json({ error: 'Nothing to update' });
  }
  try {
    const { rows } = await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, email_confirmed`,
      [
        name?.trim() || null,
        email?.trim().toLowerCase() || null,
        req.user.id,
      ]
    );
    const token = signToken(rows[0]);
    setAuthCookie(res, token);
    res.json({ user: publicUser(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    throw err;
  }
});

router.delete('/me', requireAuth, async (req, res) => {
  await query(`DELETE FROM users WHERE id = $1`, [req.user.id]);
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.post('/forgot-password', async (req, res) => {
  const email = req.body?.email?.trim().toLowerCase();
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const { rows } = await query(`SELECT id, name, email FROM users WHERE email = $1`, [email]);
  // Always succeed to avoid email enumeration
  if (rows[0]) {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await query(
      `INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)`,
      [rows[0].id, token, expires]
    );
    await sendEmail({
      to: rows[0].email,
      subject: 'Reset your StudyHub password',
      text: `Hi ${rows[0].name},\n\nUse this token to reset your password (valid 1 hour):\n${token}\n`,
    });
  }
  res.json({ ok: true, message: 'If that email exists, a reset link was sent' });
});

router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password || password.length < 8) {
    return res.status(400).json({ error: 'Token and a password of at least 8 characters are required' });
  }
  const { rows } = await query(
    `SELECT id, user_id FROM password_resets
     WHERE token = $1 AND used_at IS NULL AND expires_at > NOW()`,
    [token]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Invalid or expired reset token' });

  const hash = await bcrypt.hash(password, 10);
  await query(`UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`, [
    hash,
    rows[0].user_id,
  ]);
  await query(`UPDATE password_resets SET used_at = NOW() WHERE id = $1`, [rows[0].id]);
  res.json({ ok: true });
});

module.exports = router;
