import { DatabaseSync } from "node:sqlite";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const db = new DatabaseSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "data", "mamas.db"),
);
const emails = ["t1@x.com", "flow@x.com"];
const ids = db
  .prepare(`SELECT id FROM users WHERE email IN (${emails.map(() => "?").join(",")})`)
  .all(...emails)
  .map((r) => r.id);
for (const id of ids) {
  db.prepare("DELETE FROM pregnancies WHERE user_id = ?").run(id);
  db.prepare("DELETE FROM notifications WHERE user_id = ?").run(id);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
  db.prepare("DELETE FROM users WHERE id = ?").run(id);
}
console.log("removed", ids.length, "test users");
