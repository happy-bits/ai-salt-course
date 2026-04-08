import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_PATH = path.join(process.cwd(), "data", "users.db");

const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log("Removed existing database.");
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK(role IN ('admin', 'user', 'moderator')),
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'banned')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

interface SeedUser {
  name: string;
  email: string;
  role: "admin" | "user" | "moderator";
  status: "active" | "inactive" | "banned";
  created_at: string;
}

const users: SeedUser[] = [
  { name: "Alice Johnson", email: "alice.johnson@example.com", role: "admin", status: "active", created_at: "2024-01-15 09:30:00" },
  { name: "Bob Smith", email: "bob.smith@example.com", role: "user", status: "active", created_at: "2024-02-20 14:15:00" },
  { name: "Charlie Brown", email: "charlie.brown@example.com", role: "user", status: "inactive", created_at: "2024-03-10 11:00:00" },
  { name: "Diana Prince", email: "diana.prince@example.com", role: "moderator", status: "active", created_at: "2024-03-22 08:45:00" },
  { name: "Erik Lindgren", email: "erik.lindgren@example.com", role: "user", status: "banned", created_at: "2024-04-05 16:20:00" },
  { name: "Fatima Al-Hassan", email: "fatima.alhassan@example.com", role: "user", status: "active", created_at: "2024-04-18 10:30:00" },
  { name: "Gustav Nilsson", email: "gustav.nilsson@example.com", role: "moderator", status: "active", created_at: "2024-05-02 13:00:00" },
  { name: "Hannah Lee", email: "hannah.lee@example.com", role: "user", status: "active", created_at: "2024-05-15 09:15:00" },
  { name: "Ivan Petrov", email: "ivan.petrov@example.com", role: "user", status: "inactive", created_at: "2024-06-01 11:45:00" },
  { name: "Julia Martinez", email: "julia.martinez@example.com", role: "admin", status: "active", created_at: "2024-06-12 15:30:00" },
  { name: "Karl Svensson", email: "karl.svensson@example.com", role: "user", status: "active", created_at: "2024-07-03 08:00:00" },
  { name: "Lena Andersson", email: "lena.andersson@example.com", role: "user", status: "banned", created_at: "2024-07-20 14:00:00" },
  { name: "Mohammed Ali", email: "mohammed.ali@example.com", role: "user", status: "active", created_at: "2024-08-01 10:00:00" },
  { name: "Nora Bergström", email: "nora.bergstrom@example.com", role: "moderator", status: "inactive", created_at: "2024-08-15 12:30:00" },
  { name: "Oscar Ek", email: "oscar.ek@example.com", role: "user", status: "active", created_at: "2024-09-01 09:00:00" },
  { name: "Priya Sharma", email: "priya.sharma@example.com", role: "user", status: "active", created_at: "2024-09-18 16:45:00" },
  { name: "Quinn O'Brien", email: "quinn.obrien@example.com", role: "user", status: "inactive", created_at: "2024-10-02 11:15:00" },
  { name: "Rosa Johansson", email: "rosa.johansson@example.com", role: "admin", status: "active", created_at: "2024-10-20 08:30:00" },
  { name: "Stefan Holm", email: "stefan.holm@example.com", role: "user", status: "active", created_at: "2024-11-05 13:15:00" },
  { name: "Tina Eriksson", email: "tina.eriksson@example.com", role: "user", status: "banned", created_at: "2024-11-22 15:00:00" },
  { name: "Ulrik Dahl", email: "ulrik.dahl@example.com", role: "moderator", status: "active", created_at: "2024-12-01 10:45:00" },
  { name: "Vera Sundström", email: "vera.sundstrom@example.com", role: "user", status: "active", created_at: "2024-12-15 09:30:00" },
  { name: "William Nordin", email: "william.nordin@example.com", role: "user", status: "inactive", created_at: "2025-01-05 14:00:00" },
  { name: "Xena Wallin", email: "xena.wallin@example.com", role: "user", status: "active", created_at: "2025-01-20 11:30:00" },
  { name: "Yusuf Bengtsson", email: "yusuf.bengtsson@example.com", role: "user", status: "active", created_at: "2025-02-01 08:15:00" },
];

const insert = db.prepare(
  "INSERT INTO users (name, email, role, status, created_at) VALUES (?, ?, ?, ?, ?)"
);

const insertMany = db.transaction((list: SeedUser[]) => {
  for (const user of list) {
    insert.run(user.name, user.email, user.role, user.status, user.created_at);
  }
});

insertMany(users);

console.log(`Seeded ${users.length} users successfully.`);

const counts = db.prepare(`
  SELECT
    COUNT(*) as total,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
    SUM(CASE WHEN status = 'banned' THEN 1 ELSE 0 END) as banned
  FROM users
`).get() as { total: number; active: number; inactive: number; banned: number };

console.log(`  Total: ${counts.total}`);
console.log(`  Active: ${counts.active}, Inactive: ${counts.inactive}, Banned: ${counts.banned}`);

db.close();
