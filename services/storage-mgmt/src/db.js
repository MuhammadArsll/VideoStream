import pkg from "pg";
const { Pool } = pkg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS storage_usage (
      user_id TEXT PRIMARY KEY,
      used_bytes BIGINT NOT NULL DEFAULT 0
    );
  `);
}
