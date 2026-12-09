const { Pool } = require('pg');

const connectionString =
  process.env.DATABASE_URL || 'postgres://studyhub:studyhub@127.0.0.1:55432/studyhub';

// Hosted Postgres (Neon, Render, etc.) usually requires SSL.
const useSsl =
  process.env.PGSSL === 'true' ||
  /sslmode=require/i.test(connectionString) ||
  (process.env.NODE_ENV === 'production' && Boolean(process.env.DATABASE_URL));

const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
});

async function query(text, params) {
  return pool.query(text, params);
}

async function withClient(fn) {
  const client = await pool.connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withClient };
