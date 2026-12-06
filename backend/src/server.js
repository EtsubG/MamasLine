import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { db } from "./db.js";
import { hashPassword, verifyPassword, createSession, destroySession, requireAuth, isEmail } from "./auth.js";
import { toDateOnly, fmtDate, pregnancyStats, weekContent, ancVisits, STANDARD_MEDS } from "./pregnancy.js";
import { FACILITY_SEED } from "./facilities.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const app = express();
app.use(cors());
app.use(express.json());


/* ---------- helpers ---------- */

const now = () => new Date().toISOString();

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, language: u.language };
}

function addNotification(userId, kind, title, body) {
  db.prepare(
    "INSERT INTO notifications (id, user_id, kind, title, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(randomUUID(), userId, kind, title, body, now());
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function activePregnancy(userId) {
  return (
    db
      .prepare("SELECT * FROM pregnancies WHERE user_id = ? AND active = 1 ORDER BY created_at DESC LIMIT 1")
      .get(userId) ?? null
  );
}

function pregnancySummary(p) {
  const lmp = toDateOnly(p.lmp_date);
  const s = pregnancyStats(lmp);
  const content = weekContent(s.week);
  const trimesterLabel =
    s.trimester === 1 ? "First trimester" : s.trimester === 2 ? "Second trimester" : s.trimester === 3 ? "Third trimester" : "Past due";
  // Suggested ANC visits from the WHO schedule — a personal planning guide,
  // NOT hospital-confirmed appointments.
  const visits = ancVisits(lmp)
    .filter((v) => !v.past)
    .slice(0, 3)
    .map((v) => ({
      title: `Suggested ANC visit ${v.n} (around week ${v.week})`,
      date: new Date(`${v.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      time: null,
      isoDate: v.date,
      suggested: true,
    }));
  return {
    id: p.id,
    lmpDate: p.lmp_date,
    dueDate: fmtDate(s.due),
    week: s.week,
    dayOfWeek: s.dayOfWeek,
    daysPregnant: s.daysPregnant,
    daysToDue: s.daysToDue,
    trimester: s.trimester,
    trimesterLabel,
    progress: Math.round(s.progress),
    babySize: `Your baby is about the size of ${content.size}`,
    tip: content.tip,
    suggestedVisits: visits,
    meds: STANDARD_MEDS,
  };
}

/* ---------- auth ---------- */

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, phone, role, language } = req.body ?? {};
  if (!name || typeof name !== "string" || name.trim().length < 2)
    return res.status(400).json({ error: "Name is required (min 2 characters)" });
  if (!isEmail(email)) return res.status(400).json({ error: "A valid email is required" });
  if (typeof password !== "string" || password.length < 8)
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  const r = role === "health_worker" ? "health_worker" : "mother";
  const lang = ["en", "am", "om"].includes(language) ? language : "en";

  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (exists) return res.status(409).json({ error: "An account with this email already exists" });

  const id = randomUUID();
  db.prepare(
    "INSERT INTO users (id, name, email, phone, password_hash, role, language, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(
    id,
    name.trim(),
    email.trim().toLowerCase(),
    phone || null,
    hashPassword(password),
    r,
    lang,
    now(),
  );
  addNotification(
    id,
    "anc",
    "Welcome to Mama's Line",
    "Add your pregnancy details to start getting week-by-week tips and reminders.",
  );
  const token = createSession(id);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  res.status(201).json({ token, user: publicUser(user) });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isEmail(email) || typeof password !== "string")
    return res.status(400).json({ error: "Email and password are required" });
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.password_hash))
    return res.status(401).json({ error: "Incorrect email or password" });
  const token = createSession(user.id);
  res.json({ token, user: publicUser(user) });
});

app.post("/api/auth/logout", requireAuth, (req, res) => {
  destroySession(req.token);
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.patch("/api/auth/me", requireAuth, (req, res) => {
  const { name, phone, language } = req.body ?? {};
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2)
      return res.status(400).json({ error: "Name is required (min 2 characters)" });
    db.prepare("UPDATE users SET name = ? WHERE id = ?").run(name.trim(), req.user.id);
  }
  if (phone !== undefined) {
    if (phone !== null && typeof phone !== "string")
      return res.status(400).json({ error: "Invalid phone" });
    db.prepare("UPDATE users SET phone = ? WHERE id = ?").run(phone || null, req.user.id);
  }
  if (language !== undefined) {
    if (!["en", "am", "om"].includes(language))
      return res.status(400).json({ error: "Invalid language" });
    db.prepare("UPDATE users SET language = ? WHERE id = ?").run(language, req.user.id);
  }
  const user = db
    .prepare("SELECT id, name, email, phone, role, language FROM users WHERE id = ?")
    .get(req.user.id);
  res.json({ user });
});

/* ---------- pregnancies (user-owned records) ---------- */

app.get("/api/pregnancies", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM pregnancies WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.user.id);
  res.json({ pregnancies: rows.map((p) => pregnancySummary(p)) });
});

app.post("/api/pregnancies", requireAuth, (req, res) => {
  const { lmpDate, dueDate, notes } = req.body ?? {};
  const today = toDateOnly(fmtDate(new Date()));

  let lmp = lmpDate ? toDateOnly(lmpDate) : null;
  let due = dueDate ? toDateOnly(dueDate) : null;

  if (lmp) {
    if (lmp.getTime() > today.getTime()) return res.status(400).json({ error: "LMP date cannot be in the future" });
    if (lmp.getTime() < addDays(today, -300).getTime()) return res.status(400).json({ error: "LMP date is too far in the past" });
  } else if (due) {
    if (due.getTime() < today.getTime()) return res.status(400).json({ error: "Due date cannot be in the past" });
    lmp = addDays(due, -280);
  } else {
    return res.status(400).json({ error: "Provide either LMP date or due date" });
  }

  // Only one active pregnancy: deactivate previous ones.
  db.prepare("UPDATE pregnancies SET active = 0 WHERE user_id = ?").run(req.user.id);

  const id = randomUUID();
  db.prepare(
    "INSERT INTO pregnancies (id, user_id, lmp_date, due_date, notes, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
  ).run(id, req.user.id, fmtDate(lmp), fmtDate(addDays(lmp, 280)), notes ?? null, now());

  const p = db.prepare("SELECT * FROM pregnancies WHERE id = ?").get(id);
  const summary = pregnancySummary(p);

  // Seed actionable notifications for this pregnancy.
  const nextVisit = summary.suggestedVisits[0];
  if (nextVisit) {
    addNotification(
      req.user.id,
      "anc",
      `Suggested ANC visit — around ${nextVisit.date}`,
      `Based on your dates, ANC contact ${nextVisit.isoDate} is suggested. This is a personal plan, not a hospital-confirmed booking. Add it to your appointments when you're ready.`,
    );
  }
  addNotification(req.user.id, "med", "Daily: Iron + Folic acid", "Take 1 tablet after breakfast with water.");
  addNotification(req.user.id, "danger", "Know the danger signs", "Severe headache, blurred vision, bleeding or fever need urgent care. Call 907.");

  res.status(201).json({ pregnancy: summary });
});

app.patch("/api/pregnancies/:id", requireAuth, (req, res) => {
  const p = db.prepare("SELECT * FROM pregnancies WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!p) return res.status(404).json({ error: "Pregnancy not found" });

  const { lmpDate, dueDate, notes, active } = req.body ?? {};
  let lmp = toDateOnly(p.lmp_date);
  if (lmpDate) lmp = toDateOnly(lmpDate);
  if (dueDate && !lmpDate) lmp = addDays(toDateOnly(dueDate), -280);
  if (!lmp) return res.status(400).json({ error: "Invalid date" });

  const newActive = active === undefined ? p.active : active ? 1 : 0;
  if (newActive) db.prepare("UPDATE pregnancies SET active = 0 WHERE user_id = ? AND id != ?").run(req.user.id, p.id);

  db.prepare("UPDATE pregnancies SET lmp_date = ?, due_date = ?, notes = ?, active = ? WHERE id = ?").run(
    fmtDate(lmp),
    fmtDate(addDays(lmp, 280)),
    notes ?? p.notes,
    newActive,
    p.id,
  );
  const updated = db.prepare("SELECT * FROM pregnancies WHERE id = ?").get(p.id);
  res.json({ pregnancy: pregnancySummary(updated) });
});

// The summary that drives the dashboard.
app.get("/api/pregnancy/summary", requireAuth, (req, res) => {
  const p = activePregnancy(req.user.id);
  if (!p) return res.json({ pregnancy: null });
  res.json({ pregnancy: pregnancySummary(p) });
});

/* ---------- tips (week-appropriate, derived from pregnancy dates) ---------- */

app.get("/api/tips", requireAuth, (req, res) => {
  const p = activePregnancy(req.user.id);
  let week;
  if (req.query.week !== undefined) {
    week = Number(req.query.week);
    if (!Number.isInteger(week) || week < 1 || week > 42)
      return res.status(400).json({ error: "week must be an integer 1-42" });
  } else if (p) {
    week = pregnancyStats(toDateOnly(p.lmp_date)).week;
  } else {
    return res.json({ week: null, content: null });
  }
  const content = weekContent(week);
  res.json({
    week,
    babySize: `Your baby is about the size of ${content.size}`,
    tip: content.tip,
    trimester: week < 13 ? 1 : week < 27 ? 2 : week <= 40 ? 3 : 4,
  });
});

/* ---------- notifications (persistent, badge sync) ---------- */

app.get("/api/notifications", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100")
    .all(req.user.id);
  res.json({
    notifications: rows.map((n) => ({ ...n, unread: n.read_at == null })),
  });
});

app.post("/api/notifications/:id/read", requireAuth, (req, res) => {
  const r = db
    .prepare("UPDATE notifications SET read_at = ? WHERE id = ? AND user_id = ? AND read_at IS NULL")
    .run(now(), req.params.id, req.user.id);
  res.json({ ok: r.changes > 0 });
});

app.post("/api/notifications/read-all", requireAuth, (req, res) => {
  db.prepare("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL").run(
    now(),
    req.user.id,
  );
  res.json({ ok: true });
});

app.get("/api/notifications/unread-count", requireAuth, (req, res) => {
  const row = db
    .prepare("SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read_at IS NULL")
    .get(req.user.id);
  res.json({ unread: row.c });
});
/* ---------- appointments (personal plans, NOT hospital-confirmed bookings) ---------- */

function appointmentRow(row) {
  return { ...row, cancelled: row.cancelled_at != null };
}

app.get("/api/appointments", requireAuth, (req, res) => {
  const rows = db
    .prepare("SELECT * FROM appointments WHERE user_id = ? ORDER BY date, time LIMIT 200")
    .all(req.user.id)
    .map(appointmentRow);
  const p = activePregnancy(req.user.id);
  const suggested = p ? pregnancySummary(p).suggestedVisits : [];
  res.json({ appointments: rows, suggested });
});

app.post("/api/appointments", requireAuth, (req, res) => {
  const { title, place, date, time, notes } = req.body ?? {};
  if (!title || typeof title !== "string" || title.trim().length < 2)
    return res.status(400).json({ error: "Title is required" });
  if (!date || !toDateOnly(date)) return res.status(400).json({ error: "A valid date is required" });
  if (date < fmtDate(new Date()))
    return res.status(400).json({ error: "Date cannot be in the past" });

  const id = randomUUID();
  db.prepare(
    "INSERT INTO appointments (id, user_id, title, place, date, time, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(id, req.user.id, title.trim(), place ?? null, date, time || null, notes ?? null, now());

  addNotification(
    req.user.id,
    "anc",
    `Appointment planned: ${new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`,
    `${title.trim()}${time ? ` at ${time}` : ""} — your personal plan (not a hospital-confirmed booking).`,
  );

  const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id);
  res.status(201).json({ appointment: appointmentRow(row) });
});

app.post("/api/appointments/:id/cancel", requireAuth, (req, res) => {
  const r = db
    .prepare(
      "UPDATE appointments SET cancelled_at = ? WHERE id = ? AND user_id = ? AND cancelled_at IS NULL",
    )
    .run(now(), req.params.id, req.user.id);
  res.json({ ok: r.changes > 0 });
});

/* ---------- facilities (real coordinates) ---------- */

const facilityCache = new Map();

app.get("/api/facilities/nearby", async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radius = 10000; // Search within 10 km

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return res.status(400).json({ error: "Valid latitude and longitude are required." });
  }

  const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = facilityCache.get(cacheKey);

  if (cached && Date.now() - cached.time < 5 * 60 * 1000) {
    return res.json({ facilities: cached.facilities });
  }

  const query = `
    [out:json][timeout:25];
    (
      node(around:${radius},${lat},${lng})["amenity"~"hospital|clinic|doctors|health_post"];
      way(around:${radius},${lat},${lng})["amenity"~"hospital|clinic|doctors|health_post"];
      relation(around:${radius},${lat},${lng})["amenity"~"hospital|clinic|doctors|health_post"];

      node(around:${radius},${lat},${lng})["healthcare"~"hospital|clinic|doctor|centre|health_centre"];
      way(around:${radius},${lat},${lng})["healthcare"~"hospital|clinic|doctor|centre|health_centre"];
      relation(around:${radius},${lat},${lng})["healthcare"~"hospital|clinic|doctor|centre|health_centre"];
    );
    out center tags;
  `;

  try {
   const endpoints = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

let result = null;
let lastError = null;

for (const endpoint of endpoints) {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        "User-Agent": "MamasLine/1.0",
      },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`${endpoint} returned ${response.status}`);
    }

    result = await response.json();
    break;
  } catch (error) {
    lastError = error;
    console.error("Overpass endpoint failed:", endpoint, error.message);
  }
}

if (!result) {
  throw lastError ?? new Error("All OpenStreetMap endpoints failed.");
}

    const facilities = (result.elements ?? [])
      .map((element) => {
        const tags = element.tags ?? {};
        const latitude = element.lat ?? element.center?.lat;
        const longitude = element.lon ?? element.center?.lon;

        if (
          !tags.name ||
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude)
        ) {
          return null;
        }

        const category = tags.amenity ?? tags.healthcare ?? "";

        let type = "clinic";

        if (category === "hospital") {
          type = "hospital";
        } else if (
          ["health_post", "health_centre", "centre"].includes(category)
        ) {
          type = "center";
        }

        return {
          id: `osm-${element.type}-${element.id}`,
          name: tags.name,
          type,
          lat: latitude,
          lng: longitude,
          phone: tags.phone ?? tags["contact:phone"] ?? "",
        };
      })
      .filter(Boolean);

    const uniqueFacilities = [
      ...new Map(facilities.map((facility) => [facility.id, facility])).values(),
    ];

    facilityCache.set(cacheKey, {
      time: Date.now(),
      facilities: uniqueFacilities,
    });

    return res.json({ facilities: uniqueFacilities });
  } catch (error) {
    console.error("Nearby facilities lookup failed:", error);
    return res.status(502).json({
      error: "Nearby facilities are temporarily unavailable. Please try again.",
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

/* ---------- seed demo data ---------- */

function seed() {
  const count = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  if (count > 0) return;
  const id = randomUUID();
  db.prepare(
    "INSERT INTO users (id, name, email, phone, password_hash, role, language, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  ).run(id, "Selam Tesfaye", "demo@mamasline.et", "+251 91 000 0000", hashPassword("demo1234"), "mother", "en", now());
  addNotification(id, "anc", "Welcome to Mama's Line", "Add your pregnancy details to start getting week-by-week tips and reminders.");
  console.log("Seeded demo account: demo@mamasline.et / demo1234");
}
seed();

app.listen(PORT, () => {
  console.log(`Mama's Line backend listening on http://localhost:${PORT}`);
});
