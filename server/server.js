import express from "express";
import mysql from "mysql2/promise";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { NEIGHBORHOODS, TYPES, STATUSES } from "../src/data/seed.js";

const db = mysql.createPool({
  host: "localhost",
  user: process.env.DB_USER || "aqua",
  password: process.env.DB_PASSWORD || "aquapass",
  database: "aquaalert"
});

const hash = (password, salt = randomBytes(16).toString("hex")) =>
  salt + ":" + scryptSync(password, salt, 64).toString("hex");
const matches = (password, stored) =>
  timingSafeEqual(Buffer.from(hash(password, stored.split(":")[0])), Buffer.from(stored));
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Admin accounts are created only from the terminal:
// node server/server.js create-admin email password "Name"
if (process.argv[2] === "create-admin") {
  const [email, password, name] = process.argv.slice(3);
  if (!email || !password || password.length < 8) {
    console.log('Usage: create-admin email password(8+ characters) "Name"');
    process.exit(1);
  }
  await db.execute(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin') ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'",
    [name || "Admin", email.toLowerCase(), hash(password)]
  );
  console.log("Admin saved");
  process.exit();
}

const app = express();
app.use(express.json({ limit: "3mb" }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

const sessions = new Map(); // token -> user; cleared when the server restarts
const fail = (res, code, error) => res.status(code).json({ error });

function loggedIn(req, res, next) {
  req.token = (req.headers.authorization || "").replace("Bearer ", "");
  req.user = sessions.get(req.token);
  if (!req.user) return fail(res, 401, "Please log in");
  next();
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return fail(res, 403, "Admins only");
  next();
}
const admin = [loggedIn, adminOnly];

function startSession(res, user) {
  const token = randomBytes(32).toString("hex");
  sessions.set(token, user);
  res.json({ token, user });
}

app.post("/api/register", async (req, res) => {
  const name = text(req.body.name, 80);
  const email = text(req.body.email, 120).toLowerCase();
  const password = text(req.body.password, 100);
  if (!name || !email.includes("@") || password.length < 8) return fail(res, 400, "Check name, email and password (8+ characters)");
  const [found] = await db.execute("SELECT id FROM users WHERE email = ?", [email]);
  if (found.length) return fail(res, 409, "Email already used");
  const [result] = await db.execute("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [name, email, hash(password)]);
  startSession(res, { id: result.insertId, name, role: "resident" });
});

app.post("/api/login", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [text(req.body.email, 120).toLowerCase()]);
  const user = rows[0];
  if (!user || !matches(text(req.body.password, 100), user.password_hash)) return fail(res, 401, "Wrong email or password");
  startSession(res, { id: user.id, name: user.name, role: user.role });
});

app.post("/api/logout", loggedIn, (req, res) => {
  sessions.delete(req.token);
  res.json({ ok: true });
});
const addHistory = (id, status) => db.execute("INSERT INTO status_history (report_id, status) VALUES (?, ?)", [id, status]);
// Sends a message to everyone following the neighborhood, except the person who caused it.
const notify = (neighborhood, message, except) =>
  db.execute("INSERT INTO notifications (user_id, message) SELECT user_id, ? FROM follows WHERE neighborhood = ? AND user_id <> ?", [message, neighborhood, except]);

app.get("/api/me", loggedIn, async (req, res) => {
  const [follows] = await db.execute("SELECT neighborhood FROM follows WHERE user_id = ?", [req.user.id]);
  const [notifications] = await db.execute("SELECT id, message, is_read AS isRead, created_at AS createdAt FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20", [req.user.id]);
  res.json({ follows: follows.map((f) => f.neighborhood), notifications });
});

app.put("/api/me/read", loggedIn, async (req, res) => {
  await db.execute("UPDATE notifications SET is_read = TRUE WHERE user_id = ?", [req.user.id]);
  res.json({ ok: true });
});


app.put("/api/follows/:name", loggedIn, async (req, res) => {
  if (!NEIGHBORHOODS.includes(req.params.name)) return fail(res, 400, "Unknown neighborhood");
  const sql = req.body.follow ? "INSERT IGNORE INTO follows (user_id, neighborhood) VALUES (?, ?)" : "DELETE FROM follows WHERE user_id = ? AND neighborhood = ?";
  await db.execute(sql, [req.user.id, req.params.name]);
  res.json({ ok: true });
});

// "I have this problem too". Three neighbors confirm an open report.
app.post("/api/reports/:id/confirm", loggedIn, async (req, res) => {
  const [[report]] = await db.execute("SELECT * FROM reports WHERE id = ?", [req.params.id]);
  if (!report) return fail(res, 404, "Report not found");
  if (report.reporter_id === req.user.id || report.status === "resolved") return fail(res, 400, "You cannot confirm this report");
  const [removed] = await db.execute("DELETE FROM confirmations WHERE report_id = ? AND user_id = ?", [report.id, req.user.id]);
  if (!removed.affectedRows) await db.execute("INSERT INTO confirmations VALUES (?, ?)", [report.id, req.user.id]);
  const [[{ total }]] = await db.execute("SELECT COUNT(*) AS total FROM confirmations WHERE report_id = ?", [report.id]);
  if (total >= 3 && report.status === "open") {

    await db.execute("UPDATE reports SET status = 'confirmed' WHERE id = ?", [report.id]);
    await addHistory(report.id, "confirmed");
    await notify(report.neighborhood, `${report.type} in ${report.neighborhood} was confirmed by residents`, req.user.id);
  }
  res.json({ ok: true });
});
// Everything both modes display, so the frontend can refresh with one request.
app.get("/api/data", async (req, res) => {
  const [reports] = await db.query("SELECT id, type, neighborhood, description, status, reporter_id AS reporterId, created_at AS createdAt FROM reports ORDER BY created_at DESC, id DESC");
  const [votes] = await db.query("SELECT * FROM votes");
  const [areaRows] = await db.query("SELECT neighborhood, level, note, starts_at AS startsAt, ends_at AS endsAt, updated_at AS updatedAt FROM areas");
  const [announcements] = await db.query("SELECT id, title, body, created_at AS createdAt FROM announcements ORDER BY created_at DESC");
  const [files] = await db.query("SELECT report_id, name FROM attachments");
    const [history] = await db.query("SELECT report_id, status, changed_at AS at FROM status_history ORDER BY id");
  const [confirmed] = await db.query("SELECT * FROM confirmations");
  for (const r of reports) {
    r.history = history.filter((h) => h.report_id === r.id);
    r.confirmations = confirmed.filter((c) => c.report_id === r.id).map((c) => c.user_id);
    r.attachment = files.find((f) => f.report_id === r.id)?.name;
    r.votes = Object.fromEntries(votes.filter((v) => v.report_id === r.id).map((v) => [v.user_id, v.value]));
  }
  const areas = Object.fromEntries(areaRows.map((a) => [a.neighborhood, a]));
  res.json({ reports, areas, announcements });
});

function reportFields(body) {
  const description = text(body.description, 2000);
  const valid = TYPES.includes(body.type) && NEIGHBORHOODS.includes(body.neighborhood) && description.length >= 10;
  return valid ? [body.type, body.neighborhood, description] : null;
}

// The file type is read from the first bytes, not from the file name.
const SIGNATURES = { ffd8ff: "image/jpeg", "89504e47": "image/png", "25504446": "application/pdf" };
function readFile(file) {
  const data = Buffer.from(String(file.data), "base64");
  const start = data.subarray(0, 4).toString("hex");
  const key = Object.keys(SIGNATURES).find((s) => start.startsWith(s));
  if (!key || data.length > 2 * 1024 * 1024) return null;
  return [text(file.name, 150) || "attachment", SIGNATURES[key], data];
}

app.get("/api/reports/:id/attachment", async (req, res) => {
  const [rows] = await db.execute("SELECT mime, data FROM attachments WHERE report_id = ?", [req.params.id]);
  if (!rows[0]) return fail(res, 404, "No attachment");
  res.set({ "Content-Type": rows[0].mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
  res.send(rows[0].data);
});

app.delete("/api/reports/:id/attachment", admin, async (req, res) => {
  await db.execute("DELETE FROM attachments WHERE report_id = ?", [req.params.id]);
  res.json({ ok: true });
});

app.post("/api/reports", loggedIn, async (req, res) => {
  const fields = reportFields(req.body);
  if (!fields) return fail(res, 400, "Invalid report");
  const file = req.body.file && readFile(req.body.file);
  if (req.body.file && !file) return fail(res, 400, "Attach a JPG, PNG or PDF up to 2 MB");
  const [result] = await db.execute("INSERT INTO reports (type, neighborhood, description, reporter_id) VALUES (?, ?, ?, ?)", [...fields, req.user.id]);
  if (file) await db.execute("INSERT INTO attachments VALUES (?, ?, ?, ?)", [result.insertId, ...file]);
    await addHistory(result.insertId, "open");
  await notify(req.body.neighborhood, `New report in ${req.body.neighborhood}: ${req.body.type}`, req.user.id);
  res.status(201).json({ ok: true });
});

// Finds a report and checks that the user owns it or is an admin.
async function ownReport(req, res, next) {
  const [rows] = await db.execute("SELECT * FROM reports WHERE id = ?", [req.params.id]);
  if (!rows[0]) return fail(res, 404, "Report not found");
  if (req.user.role !== "admin" && rows[0].reporter_id !== req.user.id) return fail(res, 403, "Not allowed");
  req.report = rows[0];
  next();
}

app.put("/api/reports/:id", loggedIn, ownReport, async (req, res) => {
  const fields = reportFields(req.body);
  const status = req.body.status ?? req.report.status;
  if (!fields || !STATUSES.includes(status)) return fail(res, 400, "Invalid report");
  if (status !== req.report.status && req.user.role !== "admin") return fail(res, 403, "Only admins change status");
  await db.execute("UPDATE reports SET type = ?, neighborhood = ?, description = ?, status = ? WHERE id = ?", [...fields, status, req.report.id]);
    if (status !== req.report.status) {
    await addHistory(req.report.id, status);
    await notify(req.body.neighborhood, `${req.body.type} in ${req.body.neighborhood} is now ${status}`, req.user.id);
  }
  res.json({ ok: true });
});

app.delete("/api/reports/:id", loggedIn, ownReport, async (req, res) => {
  await db.execute("DELETE FROM reports WHERE id = ?", [req.report.id]);
  res.json({ ok: true });
});

app.put("/api/reports/:id/vote", loggedIn, async (req, res) => {
  const { value } = req.body;
  if (![1, -1, 0].includes(value)) return fail(res, 400, "Invalid vote");
  if (value === 0) await db.execute("DELETE FROM votes WHERE report_id = ? AND user_id = ?", [req.params.id, req.user.id]);
  else await db.execute("INSERT INTO votes VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)", [req.params.id, req.user.id, value]);
  res.json({ ok: true });
});

app.put("/api/areas/:name", admin, async (req, res) => {
  const { level } = req.body;
  if (!NEIGHBORHOODS.includes(req.params.name) || !["stoppage", "reduced"].includes(level)) return fail(res, 400, "Invalid area");
  await db.execute("INSERT INTO areas (neighborhood, level, note, starts_at, ends_at) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE level = VALUES(level), note = VALUES(note), starts_at = VALUES(starts_at), ends_at = VALUES(ends_at)", [req.params.name, level, text(req.body.note, 500), text(req.body.startsAt, 30) || null, text(req.body.endsAt, 30) || null]);
    await notify(req.params.name, `${level === "stoppage" ? "Water outage" : "Reduced water"} marked for ${req.params.name}. Open the app for times.`, req.user.id);
  res.json({ ok: true });
});

app.delete("/api/areas/:name", admin, async (req, res) => {
  await db.execute("DELETE FROM areas WHERE neighborhood = ?", [req.params.name]);
  res.json({ ok: true });
});

// One route for creating (no id) and editing (with id).
app.post(["/api/announcements", "/api/announcements/:id"], admin, async (req, res) => {
  const title = text(req.body.title, 120);
  const body = text(req.body.body, 2000);
  if (!title || !body) return fail(res, 400, "Title and text are required");
  if (req.params.id) await db.execute("UPDATE announcements SET title = ?, body = ? WHERE id = ?", [title, body, req.params.id]);
  else await db.execute("INSERT INTO announcements (title, body) VALUES (?, ?)", [title, body]);
  res.json({ ok: true });
});

app.delete("/api/announcements/:id", admin, async (req, res) => {
  await db.execute("DELETE FROM announcements WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
});

app.listen(3001, () => console.log("API on http://localhost:3001"));