import express from "express";
import dotenv from "dotenv";
import { pool, initDb } from "./db.js";

dotenv.config();
const app = express();
app.use(express.json());

await initDb();

app.get("/health", (_, res) => res.json({ status: "ok" }));

app.post("/logs", async (req, res) => {
  const { service, level, tenant_id, user_id, action, details } = req.body;

  await pool.query(
    `INSERT INTO logs (service, level, tenant_id, user_id, action, details)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [service, level, tenant_id, user_id, action, details || {}]
  );

  res.json({ ok: true });
});

app.listen(8000, () => console.log("LoggingServ running"));
