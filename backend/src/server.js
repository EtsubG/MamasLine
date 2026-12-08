
import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";

import { getDb } from "./mongo.js";

import {
  hashPassword,
  verifyPassword,
  createSession,
  destroySession,
  requireAuth,
  isEmail
} from "./auth.js";

import {
  toDateOnly,
  fmtDate,
  pregnancyStats,
  weekContent,
  ancVisits,
  STANDARD_MEDS
} from "./pregnancy.js";

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

const app = express();

app.use(cors());
app.use(express.json());

/* ---------- helpers ---------- */

const now = () => new Date().toISOString();

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    language: user.language
  };
}

// Express 4 async route error handler.
function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

async function addNotification(userId, kind, title, body) {
  const db = await getDb();
  const id = randomUUID();

  await db.collection("notifications").insertOne({
    _id: id,
    id,
    user_id: userId,
    kind,
    title,
    body,
    created_at: now(),
    read_at: null
  });
}

function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

async function activePregnancy(userId) {
  const db = await getDb();

  return await db.collection("pregnancies").findOne(
    {
      user_id: userId,
      active: 1
    },
    {
      sort: { created_at: -1 },
      projection: { _id: 0 }
    }
  );
}

function pregnancySummary(p) {
  const lmp = toDateOnly(p.lmp_date);
  const stats = pregnancyStats(lmp);
  const content = weekContent(stats.week);

  const trimesterLabel =
    stats.trimester === 1
      ? "First trimester"
      : stats.trimester === 2
        ? "Second trimester"
        : stats.trimester === 3
          ? "Third trimester"
          : "Past due";

  const visits = ancVisits(lmp)
    .filter((visit) => !visit.past)
    .slice(0, 3)
    .map((visit) => ({
      title: `Suggested ANC visit ${visit.n} (around week ${visit.week})`,
      date: new Date(`${visit.date}T00:00:00Z`).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          timeZone: "UTC"
        }
      ),
      time: null,
      isoDate: visit.date,
      suggested: true
    }));

  return {
    id: p.id,
    lmpDate: p.lmp_date,
    dueDate: fmtDate(stats.due),
    week: stats.week,
    dayOfWeek: stats.dayOfWeek,
    daysPregnant: stats.daysPregnant,
    daysToDue: stats.daysToDue,
    trimester: stats.trimester,
    trimesterLabel,
    progress: Math.round(stats.progress),
    babySize: `Your baby is about the size of ${content.size}`,
    tip: content.tip,
    suggestedVisits: visits,
    meds: STANDARD_MEDS
  };
}

/* ---------- authentication ---------- */

app.post(
  "/api/auth/register",
  asyncRoute(async (req, res) => {
    const {
      name,
      email,
      password,
      phone,
      role,
      language
    } = req.body ?? {};

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        error: "Name is required (min 2 characters)"
      });
    }

    if (!isEmail(email)) {
      return res.status(400).json({
        error: "A valid email is required"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        error: "Password must be at least 8 characters"
      });
    }

    const db = await getDb();

    const normalizedEmail = email.trim().toLowerCase();

    const exists = await db.collection("users").findOne({
      email: normalizedEmail
    });

    if (exists) {
      return res.status(409).json({
        error: "An account with this email already exists"
      });
    }

    const id = randomUUID();

    const userDocument = {
      _id: id,
      id,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone || null,
      password_hash: hashPassword(password),
      role: role === "health_worker" ? "health_worker" : "mother",
      language: ["en", "am", "om"].includes(language) ? language : "en",
      created_at: now()
    };

    try {
      await db.collection("users").insertOne(userDocument);
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          error: "An account with this email already exists"
        });
      }
      throw error;
    }

    await addNotification(
      id,
      "anc",
      "Welcome to Mama's Line",
      "Add your pregnancy details to start getting week-by-week tips and reminders."
    );

    const token = await createSession(id);

    res.status(201).json({
      token,
      user: publicUser(userDocument)
    });
  })
);

app.post(
  "/api/auth/login",
  asyncRoute(async (req, res) => {
    const { email, password } = req.body ?? {};

    if (!isEmail(email) || typeof password !== "string") {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    const db = await getDb();

    const user = await db.collection("users").findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        error: "Incorrect email or password"
      });
    }

    const token = await createSession(user.id);

    res.json({
      token,
      user: publicUser(user)
    });
  })
);

app.post(
  "/api/auth/logout",
  requireAuth,
  asyncRoute(async (req, res) => {
    await destroySession(req.token);

    res.json({ ok: true });
  })
);

app.get(
  "/api/auth/me",
  requireAuth,
  asyncRoute(async (req, res) => {
    res.json({ user: req.user });
  })
);

app.patch(
  "/api/auth/me",
  requireAuth,
  asyncRoute(async (req, res) => {
    const { name, phone, language } = req.body ?? {};

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          error: "Name is required (min 2 characters)"
        });
      }

      updates.name = name.trim();
    }

    if (phone !== undefined) {
      if (phone !== null && typeof phone !== "string") {
        return res.status(400).json({
          error: "Invalid phone"
        });
      }

      updates.phone = phone || null;
    }

    if (language !== undefined) {
      if (!["en", "am", "om"].includes(language)) {
        return res.status(400).json({
          error: "Invalid language"
        });
      }

      updates.language = language;
    }

    const db = await getDb();

    if (Object.keys(updates).length > 0) {
      await db.collection("users").updateOne(
        { id: req.user.id },
        { $set: updates }
      );
    }

    const user = await db.collection("users").findOne(
      { id: req.user.id },
      {
        projection: {
          _id: 0,
          id: 1,
          name: 1,
          email: 1,
          phone: 1,
          role: 1,
          language: 1
        }
      }
    );

    res.json({ user });
  })
);

/* ---------- pregnancies ---------- */

app.get(
  "/api/pregnancies",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const rows = await db.collection("pregnancies")
      .find(
        { user_id: req.user.id },
        { projection: { _id: 0 } }
      )
      .sort({ created_at: -1 })
      .toArray();

    res.json({
      pregnancies: rows.map(pregnancySummary)
    });
  })
);

app.post(
  "/api/pregnancies",
  requireAuth,
  asyncRoute(async (req, res) => {
    const { lmpDate, dueDate, notes } = req.body ?? {};

    const today = toDateOnly(fmtDate(new Date()));

    let lmp = lmpDate ? toDateOnly(lmpDate) : null;
    const due = dueDate ? toDateOnly(dueDate) : null;

    if (lmp) {
      if (lmp.getTime() > today.getTime()) {
        return res.status(400).json({
          error: "LMP date cannot be in the future"
        });
      }

      if (lmp.getTime() < addDays(today, -300).getTime()) {
        return res.status(400).json({
          error: "LMP date is too far in the past"
        });
      }
    } else if (due) {
      if (due.getTime() < today.getTime()) {
        return res.status(400).json({
          error: "Due date cannot be in the past"
        });
      }

      lmp = addDays(due, -280);
    } else {
      return res.status(400).json({
        error: "Provide either LMP date or due date"
      });
    }

    const db = await getDb();

    // Deactivate previous pregnancies for this user.
    await db.collection("pregnancies").updateMany(
      { user_id: req.user.id },
      { $set: { active: 0 } }
    );

    const id = randomUUID();

    const pregnancy = {
      _id: id,
      id,
      user_id: req.user.id,
      lmp_date: fmtDate(lmp),
      due_date: fmtDate(addDays(lmp, 280)),
      notes: notes ?? null,
      active: 1,
      created_at: now()
    };

    await db.collection("pregnancies").insertOne(pregnancy);

    const summary = pregnancySummary(pregnancy);

    const nextVisit = summary.suggestedVisits[0];

    if (nextVisit) {
      await addNotification(
        req.user.id,
        "anc",
        `Suggested ANC visit — around ${nextVisit.date}`,
        `Based on your dates, ANC contact ${nextVisit.isoDate} is suggested. This is a personal plan, not a hospital-confirmed booking. Add it to your appointments when you're ready.`
      );
    }

    await addNotification(
      req.user.id,
      "med",
      "Daily: Iron + Folic acid",
      "Take 1 tablet after breakfast with water."
    );

    await addNotification(
      req.user.id,
      "danger",
      "Know the danger signs",
      "Severe headache, blurred vision, bleeding or fever need urgent care. Call 907."
    );

    res.status(201).json({
      pregnancy: summary
    });
  })
);

app.patch(
  "/api/pregnancies/:id",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const p = await db.collection("pregnancies").findOne({
      id: req.params.id,
      user_id: req.user.id
    });

    if (!p) {
      return res.status(404).json({
        error: "Pregnancy not found"
      });
    }

    const { lmpDate, dueDate, notes, active } = req.body ?? {};

    let lmp = toDateOnly(p.lmp_date);

    if (lmpDate) {
      lmp = toDateOnly(lmpDate);
    }

    if (dueDate && !lmpDate) {
      lmp = addDays(toDateOnly(dueDate), -280);
    }

    if (!lmp) {
      return res.status(400).json({
        error: "Invalid date"
      });
    }

    const newActive = active === undefined
      ? p.active
      : active ? 1 : 0;

    if (newActive) {
      await db.collection("pregnancies").updateMany(
        {
          user_id: req.user.id,
          id: { $ne: p.id }
        },
        { $set: { active: 0 } }
      );
    }

    const updatedFields = {
      lmp_date: fmtDate(lmp),
      due_date: fmtDate(addDays(lmp, 280)),
      notes: notes ?? p.notes,
      active: newActive
    };

    await db.collection("pregnancies").updateOne(
      {
        id: p.id,
        user_id: req.user.id
      },
      { $set: updatedFields }
    );

    res.json({
      pregnancy: pregnancySummary({
        ...p,
        ...updatedFields
      })
    });
  })
);

app.get(
  "/api/pregnancy/summary",
  requireAuth,
  asyncRoute(async (req, res) => {
    const p = await activePregnancy(req.user.id);

    if (!p) {
      return res.json({ pregnancy: null });
    }

    res.json({
      pregnancy: pregnancySummary(p)
    });
  })
);

/* ---------- pregnancy tips ---------- */

app.get(
  "/api/tips",
  requireAuth,
  asyncRoute(async (req, res) => {
    const p = await activePregnancy(req.user.id);

    let week;

    if (req.query.week !== undefined) {
      week = Number(req.query.week);

      if (!Number.isInteger(week) || week < 1 || week > 42) {
        return res.status(400).json({
          error: "week must be an integer 1-42"
        });
      }
    } else if (p) {
      week = pregnancyStats(toDateOnly(p.lmp_date)).week;
    } else {
      return res.json({
        week: null,
        content: null
      });
    }

    const content = weekContent(week);

    res.json({
      week,
      babySize: `Your baby is about the size of ${content.size}`,
      tip: content.tip,
      trimester: week < 13 ? 1 : week < 27 ? 2 : week <= 40 ? 3 : 4
    });
  })
);

/* ---------- notifications ---------- */

app.get(
  "/api/notifications",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const rows = await db.collection("notifications")
      .find(
        { user_id: req.user.id },
        { projection: { _id: 0 } }
      )
      .sort({ created_at: -1 })
      .limit(100)
      .toArray();

    res.json({
      notifications: rows.map((notification) => ({
        ...notification,
        unread: notification.read_at == null
      }))
    });
  })
);

app.post(
  "/api/notifications/:id/read",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const result = await db.collection("notifications").updateOne(
      {
        id: req.params.id,
        user_id: req.user.id,
        read_at: null
      },
      {
        $set: { read_at: now() }
      }
    );

    res.json({
      ok: result.modifiedCount > 0
    });
  })
);

app.post(
  "/api/notifications/read-all",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    await db.collection("notifications").updateMany(
      {
        user_id: req.user.id,
        read_at: null
      },
      {
        $set: { read_at: now() }
      }
    );

    res.json({ ok: true });
  })
);

app.get(
  "/api/notifications/unread-count",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const count = await db.collection("notifications").countDocuments({
      user_id: req.user.id,
      read_at: null
    });

    res.json({ unread: count });
  })
);

/* ---------- appointments ---------- */

function appointmentRow(row) {
  return {
    ...row,
    cancelled: row.cancelled_at != null
  };
}

app.get(
  "/api/appointments",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const rows = await db.collection("appointments")
      .find(
        { user_id: req.user.id },
        { projection: { _id: 0 } }
      )
      .sort({ date: 1, time: 1 })
      .limit(200)
      .toArray();

    const p = await activePregnancy(req.user.id);

    const suggested = p
      ? pregnancySummary(p).suggestedVisits
      : [];

    res.json({
      appointments: rows.map(appointmentRow),
      suggested
    });
  })
);

app.post(
  "/api/appointments",
  requireAuth,
  asyncRoute(async (req, res) => {
    const { title, place, date, time, notes } = req.body ?? {};

    if (!title || typeof title !== "string" || title.trim().length < 2) {
      return res.status(400).json({
        error: "Title is required"
      });
    }

    if (!date || !toDateOnly(date)) {
      return res.status(400).json({
        error: "A valid date is required"
      });
    }

    if (date < fmtDate(new Date())) {
      return res.status(400).json({
        error: "Date cannot be in the past"
      });
    }

    const db = await getDb();

    const id = randomUUID();

    const appointment = {
      _id: id,
      id,
      user_id: req.user.id,
      title: title.trim(),
      place: place ?? null,
      date,
      time: time || null,
      notes: notes ?? null,
      cancelled_at: null,
      created_at: now()
    };

    await db.collection("appointments").insertOne(appointment);

    await addNotification(
      req.user.id,
      "anc",
      `Appointment planned: ${new Date(`${date}T00:00:00Z`).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          timeZone: "UTC"
        }
      )}`,
      `${title.trim()}${time ? ` at ${time}` : ""} — your personal plan (not a hospital-confirmed booking).`
    );

    res.status(201).json({
      appointment: appointmentRow(appointment)
    });
  })
);

app.post(
  "/api/appointments/:id/cancel",
  requireAuth,
  asyncRoute(async (req, res) => {
    const db = await getDb();

    const result = await db.collection("appointments").updateOne(
      {
        id: req.params.id,
        user_id: req.user.id,
        cancelled_at: null
      },
      {
        $set: { cancelled_at: now() }
      }
    );

    res.json({
      ok: result.modifiedCount > 0
    });
  })
);

/* ---------- nearby health facilities ---------- */

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = (degrees) => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) ** 2;

  return earthRadiusKm * 2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

app.get(
  "/api/facilities/nearby",
  asyncRoute(async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 || lat > 90 ||
      lng < -180 || lng > 180
    ) {
      return res.status(400).json({
        error: "Valid latitude and longitude are required."
      });
    }

    const db = await getDb();

    const facilities = await db.collection("facilities")
      .find(
        {},
        {
          projection: {
            _id: 0,
            id: 1,
            name: 1,
            type: 1,
            lat: 1,
            lng: 1,
            phone: 1
          }
        }
      )
      .toArray();

    const nearbyFacilities = facilities
      .map((facility) => ({
        ...facility,
        phone: facility.phone ?? "",
        distanceKm: Number(
          calculateDistance(
            lat,
            lng,
            facility.lat,
            facility.lng
          ).toFixed(2)
        )
      }))
      .filter((facility) => facility.distanceKm <= 30)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      facilities: nearbyFacilities,
      total: nearbyFacilities.length,
      source: "Mama's Line local facility database"
    });
  })
);

/* ---------- health check ---------- */

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

/* ---------- error handling ---------- */

app.use((error, req, res, next) => {
  console.error("API error:", error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    error: "An unexpected server error occurred."
  });
});

/* ---------- export Express app ---------- */

export default app;

/* ---------- start local server only ---------- */

if (!process.env.NETLIFY) {
  app.listen(PORT, () => {
    console.log(`Mama's Line backend listening on http://localhost:${PORT}`);
  });
}