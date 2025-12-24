import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import { pool, initDb } from "./db.js";
import { uploadVideo, getBucket } from "./gcs.js";
import {
  checkStorage,
  addStorage,
  subtractStorage,
  consumeBandwidth,
  logEvent
} from "./clients.js";

dotenv.config();
const app = express();
app.use(express.json());

ffmpeg.setFfmpegPath(ffmpegPath);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }
});

await initDb();

/* ---------------- IDENTITY ---------------- */
function identity(req, res, next) {
  const tenant_id = req.header("x-tenant-id");
  const user_id = req.header("x-user-id");
  if (!tenant_id || !user_id) {
    return res.status(401).json({ error: "Missing identity" });
  }
  req.identity = { tenant_id, user_id };
  next();
}

/* ---------------- HEALTH ---------------- */
app.get("/health", (_, res) => res.json({ status: "ok" }));

/* ---------------- LIST VIDEOS ---------------- */
/* ---------------- LIST VIDEOS ---------------- */
app.get("/videos/all", identity, async (req, res) => {
  const { tenant_id } = req.identity;
  const r = await pool.query(
    "SELECT id, filename, gcs_object, user_id, views, likes FROM videos WHERE tenant_id=$1 ORDER BY created_at DESC",
    [tenant_id]
  );
  res.json({ videos: r.rows });
});

app.get("/videos", identity, async (req, res) => {
  const { tenant_id, user_id } = req.identity;
  const r = await pool.query(
    "SELECT id, filename, gcs_object, user_id, views, likes FROM videos WHERE tenant_id=$1 AND user_id=$2 ORDER BY created_at DESC",
    [tenant_id, user_id]
  );
  res.json({ videos: r.rows });
});


/* ---------------- TRANSCODE HELPER ---------------- */
async function transcodeToBrowserSafe(buffer, inputExt = ".mp4") {
  const tmpDir = "/tmp";
  const inputPath = path.join(tmpDir, `${crypto.randomUUID()}${inputExt}`);
  const outputPath = path.join(tmpDir, `${crypto.randomUUID()}.mp4`);

  fs.writeFileSync(inputPath, buffer);

  await new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions([
        "-movflags faststart",
        "-pix_fmt yuv420p",
        "-profile:v baseline",
        "-level 3.0"
      ])
      .videoCodec("libx264")
      .audioCodec("aac")
      .format("mp4")
      .on("end", resolve)
      .on("error", reject)
      .save(outputPath);
  });

  const outputBuffer = fs.readFileSync(outputPath);

  fs.unlinkSync(inputPath);
  fs.unlinkSync(outputPath);

  return outputBuffer;
}

/* ---------------- UPLOAD VIDEO ---------------- */
app.post(
  "/videos/upload",
  identity,
  upload.single("video"),
  async (req, res) => {
    const { tenant_id, user_id } = req.identity;
    const file = req.file;

    if (!file) return res.status(400).json({ error: "No file" });

    try {
      await consumeBandwidth(user_id, file.size);
    } catch {
      return res.status(403).json({ error: "Daily bandwidth exceeded" });
    }

    const storage = await checkStorage(user_id, file.size);
    if (!storage.allowed) {
      return res.status(403).json({ error: "Storage quota exceeded" });
    }

    const id = crypto.randomUUID();
    const objectPath = `videos/${tenant_id}/${user_id}/${id}.mp4`;

    // 🔁 PERMANENT FIX: TRANSCODE EVERYTHING
    const safeBuffer = await transcodeToBrowserSafe(file.buffer);

    const publicUrl = await uploadVideo(safeBuffer, objectPath);

    await pool.query(
      "INSERT INTO videos (id, tenant_id, user_id, filename, gcs_object, size_bytes) VALUES ($1,$2,$3,$4,$5,$6)",
      [id, tenant_id, user_id, file.originalname, objectPath, safeBuffer.length]
    );

    await addStorage(user_id, safeBuffer.length);

    await logEvent({
      service: "video-model",
      level: "INFO",
      tenant_id,
      user_id,
      action: "UPLOAD",
      details: { filename: file.originalname }
    });

    res.json({ ok: true, id, url: publicUrl });
  }
);

/* ---------------- DELETE VIDEO ---------------- */
app.delete("/videos/:id", identity, async (req, res) => {
  const { tenant_id, user_id } = req.identity;
  const id = req.params.id;

  const r = await pool.query(
    "SELECT * FROM videos WHERE id=$1 AND tenant_id=$2 AND user_id=$3",
    [id, tenant_id, user_id]
  );
  if (!r.rows.length) return res.status(404).json({ error: "Not found" });

  const v = r.rows[0];
  await getBucket().file(v.gcs_object).delete().catch(() => { });
  await pool.query("DELETE FROM videos WHERE id=$1", [id]);
  await subtractStorage(user_id, v.size_bytes);

  await logEvent({
    service: "video-model",
    level: "INFO",
    tenant_id,
    user_id,
    action: "DELETE",
    details: { id }
  });

  res.json({ ok: true });
});

/* ---------------- INTERACTIONS ---------------- */
app.post("/videos/:id/view", identity, async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE videos SET views = views + 1 WHERE id=$1", [id]);
  res.json({ ok: true });
});

app.post("/videos/:id/like", identity, async (req, res) => {
  const { id } = req.params;
  await pool.query("UPDATE videos SET likes = likes + 1 WHERE id=$1", [id]);
  res.json({ ok: true });
});

/* ---------------- START ---------------- */
app.listen(8000, () => console.log("VideoModelServ running on port 8000"));
