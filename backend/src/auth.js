
import {
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual
} from "node:crypto";

import { getDb } from "./mongo.js";

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;

  const [salt, hash] = stored.split(":");

  if (!salt || !hash) return false;

  try {
    const candidate = scryptSync(password, salt, 64);
    const storedHash = Buffer.from(hash, "hex");

    if (storedHash.length !== candidate.length) return false;

    return timingSafeEqual(storedHash, candidate);
  } catch {
    return false;
  }
}

export async function createSession(userId) {
  const db = await getDb();

  const token =
    randomUUID().replace(/-/g, "") +
    randomBytes(16).toString("hex");

  await db.collection("sessions").insertOne({
    _id: token,
    token,
    user_id: userId,
    created_at: new Date().toISOString()
  });

  return token;
}

export async function destroySession(token) {
  if (!token) return;

  const db = await getDb();

  await db.collection("sessions").deleteOne({ token });
}

export async function userFromToken(token) {
  if (!token) return null;

  const db = await getDb();

  const session = await db.collection("sessions").findOne({
    token
  });

  if (!session) return null;

  const user = await db.collection("users").findOne(
    { id: session.user_id },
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

  return user ?? null;
}

// Express middleware: requires a valid Bearer token.
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization ?? "";

    const token = header.startsWith("Bearer ")
      ? header.slice(7)
      : null;

    const user = await userFromToken(token);

    if (!user) {
      return res.status(401).json({
        error: "Not authenticated"
      });
    }

    req.user = user;
    req.token = token;

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      error: "Authentication service unavailable"
    });
  }
}

export function isEmail(value) {
  return (
    typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}
