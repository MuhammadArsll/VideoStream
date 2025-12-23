import express from "express";
import dotenv from "dotenv";
import { pool, initDb } from "./db.js";
import { hashPassword, verifyPassword, createToken } from "./auth.js";
import crypto from "crypto";

dotenv.config();
const app = express();
app.use(express.json());

// Basic CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

await initDb();

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

// Create tenant
app.post("/tenants", async (req, res) => {
  const { id, name } = req.body;
  await pool.query("INSERT INTO tenants VALUES ($1,$2)", [id, name]);
  res.json({ ok: true });
});

// Create user
app.post("/users", async (req, res) => {
  const { id, tenant_id, email, password, role } = req.body;
  const hash = await hashPassword(password);
  await pool.query(
    "INSERT INTO users VALUES ($1,$2,$3,$4,$5)",
    [id, tenant_id, email, hash, role]
  );
  res.json({ ok: true });
});

// Signup
app.post("/auth/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  try {
    // Check if user exists
    const existing = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (existing.rows.length) {
      return res.status(400).json({ error: "User already exists" });
    }

    const userId = crypto.randomUUID();
    const tenantId = "default";
    const role = "user";

    // Ensure default tenant exists
    await pool.query(
      "INSERT INTO tenants (id, name) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",
      [tenantId, "Default Tenant"]
    );

    // Create user
    const hash = await hashPassword(password);
    await pool.query(
      "INSERT INTO users (id, tenant_id, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)",
      [userId, tenantId, email, hash, role]
    );

    const user = { id: userId, email, tenant_id: tenantId, role };
    res.json({ token: createToken(user) });
  } catch (e) {
    console.error("SIGNUP ERROR:", e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Login
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const r = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
  if (!r.rows.length) return res.status(401).json({ error: "Invalid login" });

  const user = r.rows[0];
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid login" });

  res.json({ token: createToken(user) });
});

app.listen(8000, () => console.log("UserAccMgmtServ running"));
