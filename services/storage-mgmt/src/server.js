import express from "express";
import dotenv from "dotenv";
import { pool, initDb } from "./db.js";

dotenv.config();
const app = express();
app.use(express.json());

const QUOTA = Number(process.env.STORAGE_QUOTA_BYTES || 52428800); // 50MB
const WARN_RATIO = Number(process.env.WARN_RATIO || 0.8);

await initDb();

app.get("/health", (_, res) => res.json({ status: "ok" }));

async function getUsed(user_id) {
  const r = await pool.query("SELECT used_bytes FROM storage_usage WHERE user_id=$1", [user_id]);
  if (!r.rows.length) {
    await pool.query("INSERT INTO storage_usage (user_id) VALUES ($1)", [user_id]);
    return 0;
  }
  return Number(r.rows[0].used_bytes);
}

app.get("/storage/:user_id", async (req, res) => {
  const used = await getUsed(req.params.user_id);
  res.json({
    used_bytes: used,
    quota_bytes: QUOTA,
    warn: used >= QUOTA * WARN_RATIO,
    blocked: used >= QUOTA
  });
});

app.post("/storage/can-reserve", async (req, res) => {
  const { user_id, bytes } = req.body;
  const used = await getUsed(user_id);
  const after = used + Number(bytes);
  res.json({
    allowed: after <= QUOTA,
    warn: after >= QUOTA * WARN_RATIO,
    blocked: after > QUOTA
  });
});

app.post("/storage/commit-add", async (req, res) => {
  const { user_id, bytes } = req.body;
  const used = await getUsed(user_id);
  const after = used + Number(bytes);
  if (after > QUOTA) return res.status(403).json({ error: "Quota exceeded" });
  await pool.query("UPDATE storage_usage SET used_bytes=$1 WHERE user_id=$2", [after, user_id]);
  res.json({ ok: true });
});

app.post("/storage/commit-subtract", async (req, res) => {
  const { user_id, bytes } = req.body;
  const used = await getUsed(user_id);
  const after = Math.max(0, used - Number(bytes));
  await pool.query("UPDATE storage_usage SET used_bytes=$1 WHERE user_id=$2", [after, user_id]);
  res.json({ ok: true });
});

app.listen(8000, () => console.log("StorageMgmtServ running"));
