import { DatabaseSync } from "node:sqlite";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const db = new DatabaseSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "data", "mamas.db"),
);
const info = db.prepare("PRAGMA table_info(appointments)").all();
console.log("current columns:", info.map((c) => c.name).join(", "));
if (info.some((c) => c.name === "facility_name")) {
  db.exec("DROP TABLE appointments");
  db.exec(`CREATE TABLE appointments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    place TEXT,
    date TEXT NOT NULL,
    time TEXT,
    notes TEXT,
    cancelled_at TEXT,
    created_at TEXT NOT NULL
  )`);
  console.log("recreated appointments table with the correct schema");
} else if (info.length === 0) {
  console.log("no appointments table found");
} else {
  console.log("schema already correct, nothing to do");
}
