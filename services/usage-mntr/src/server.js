import express from "express";
import dotenv from "dotenv";
import { redis } from "./redis.js";

dotenv.config();
const app = express();
app.use(express.json());

const DAILY_QUOTA = Number(process.env.DAILY_BW_QUOTA_BYTES || 104857600); // 100MB
const WARN_RATIO = Number(process.env.WARN_RATIO || 0.8);

function todayKey(user_id) {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `bw:${user_id}:${y}-${m}-${day}`;
}

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.get("/usage/:user_id", async (req, res) => {
  const key = todayKey(req.params.user_id);
  const used = Number(await redis.get(key)) || 0;
  res.json({
    used_bytes: used,
    quota_bytes: DAILY_QUOTA,
    warn: used >= DAILY_QUOTA * WARN_RATIO,
    blocked: used >= DAILY_QUOTA
  });
});

app.post("/usage/consume", async (req, res) => {
  const { user_id, bytes } = req.body;
  const key = todayKey(user_id);

  const used = Number(await redis.get(key)) || 0;
  const after = used + Number(bytes);

  if (after > DAILY_QUOTA) {
    return res.status(403).json({
      allowed: false,
      error: "Daily bandwidth exceeded",
      used_bytes: used,
      after_bytes: after
    });
  }

  await redis.multi()
    .incrby(key, Number(bytes))
    .expire(key, 36 * 60 * 60)
    .exec();

  res.json({
    allowed: true,
    used_bytes: after,
    warn: after >= DAILY_QUOTA * WARN_RATIO
  });
});

app.listen(8000, () => console.log("UsageMntrServ running"));
