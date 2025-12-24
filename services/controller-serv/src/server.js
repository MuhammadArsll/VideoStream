import express from "express";
import dotenv from "dotenv";
import axios from "axios";
import multer from "multer";
import jwt from "jsonwebtoken";
import FormData from "form-data";
import cors from "cors";

dotenv.config();

const app = express();

// Manual CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

const VIDEO_MODEL_URL = process.env.VIDEO_MODEL_URL;
const USER_ACC_URL = process.env.USER_ACC_URL;
const STORAGE_MGMT_URL = process.env.STORAGE_MGMT_URL || "http://localhost:8001";
const JWT_SECRET = process.env.JWT_SECRET;

/* ---------------- HEALTH ---------------- */
app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

/* ---------------- LOGIN (PASSTHROUGH) ---------------- */
app.post("/api/auth/login", async (req, res) => {
  try {
    const r = await axios.post(`${USER_ACC_URL}/auth/login`, req.body);
    res.json(r.data);
  } catch (err) {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

/* ---------------- SIGNUP (PASSTHROUGH) ---------------- */
app.post("/api/auth/signup", async (req, res) => {
  try {
    const r = await axios.post(`${USER_ACC_URL}/auth/signup`, req.body);
    res.json(r.data);
  } catch (err) {
    if (err.response) {
      res.status(err.response.status).json(err.response.data);
    } else {
      res.status(500).json({ error: "Signup failed" });
    }
  }
});

/* ---------------- AUTH MIDDLEWARE ---------------- */
function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing token" });
  }

  try {
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.identity = decoded; // { user_id, tenant_id, role }
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

function identityHeaders(req) {
  return {
    "x-tenant-id": req.identity.tenant_id,
    "x-user-id": req.identity.user_id
  };
}

/* ---------------- LIST VIDEOS ---------------- */
/* ---------------- LIST VIDEOS ---------------- */
app.get("/api/videos/all", authenticate, async (req, res) => {
  try {
    const r = await axios.get(`${VIDEO_MODEL_URL}/videos/all`, {
      headers: identityHeaders(req)
    });
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch all videos" });
  }
});

app.get("/api/videos", authenticate, async (req, res) => {
  try {
    const r = await axios.get(`${VIDEO_MODEL_URL}/videos`, {
      headers: identityHeaders(req)
    });
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});


/* ---------------- UPLOAD VIDEO ---------------- */
app.post(
  "/api/videos/upload",
  authenticate,
  upload.single("video"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    try {
      const form = new FormData();
      form.append("video", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype
      });

      const r = await axios.post(
        `${VIDEO_MODEL_URL}/videos/upload`,
        form,
        {
          headers: {
            ...identityHeaders(req),
            ...form.getHeaders()
          }
        }
      );

      res.json(r.data);
    } catch (err) {
      if (err.response) {
        res.status(err.response.status).json(err.response.data);
      } else {
        res.status(500).json({ error: "Upload failed" });
      }
    }
  }
);

/* ---------------- DELETE VIDEO ---------------- */
app.delete("/api/videos/:id", authenticate, async (req, res) => {
  try {
    const r = await axios.delete(
      `${VIDEO_MODEL_URL}/videos/${req.params.id}`,
      { headers: identityHeaders(req) }
    );
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

/* ---------------- INTERACTIONS ---------------- */
app.post("/api/videos/:id/view", authenticate, async (req, res) => {
  try {
    const r = await axios.post(
      `${VIDEO_MODEL_URL}/videos/${req.params.id}/view`,
      {},
      { headers: identityHeaders(req) }
    );
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to update view count" });
  }
});

app.post("/api/videos/:id/like", authenticate, async (req, res) => {
  try {
    const r = await axios.post(
      `${VIDEO_MODEL_URL}/videos/${req.params.id}/like`,
      {},
      { headers: identityHeaders(req) }
    );
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to update like count" });
  }
});

/* ---------------- STORAGE QUOTA ---------------- */
app.get("/api/storage/quota", authenticate, async (req, res) => {
  try {
    const userId = req.identity.user_id;

    // Get storage usage from storage-mgmt service
    const storageRes = await axios.get(`${STORAGE_MGMT_URL}/storage/${userId}`);
    const { used_bytes, quota_bytes } = storageRes.data;

    // Get video count from video-model service
    const videosRes = await axios.get(`${VIDEO_MODEL_URL}/videos`, {
      headers: identityHeaders(req)
    });
    const videoCount = videosRes.data.videos?.length || 0;

    res.json({
      used: used_bytes,
      limit: quota_bytes,
      videoCount: videoCount
    });
  } catch (err) {
    console.error("Storage quota error:", err);
    res.status(500).json({ error: "Failed to fetch storage quota" });
  }
});

/* ---------------- START SERVER ---------------- */
app.listen(8000, () => {
  console.log("ControllerServ running on port 8000");
});