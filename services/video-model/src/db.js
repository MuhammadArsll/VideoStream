import pkg from "pg";
const { Pool } = pkg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      user_id TEXT,
      filename TEXT,
      gcs_object TEXT,
      size_bytes BIGINT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  // Migrations for existing deployments
  try {
    await pool.query("ALTER TABLE videos ADD COLUMN IF NOT EXISTS views BIGINT DEFAULT 0");
    await pool.query("ALTER TABLE videos ADD COLUMN IF NOT EXISTS likes BIGINT DEFAULT 0");
  } catch (e) {
    console.log("Migration error (ignored):", e.message);
  }
}
