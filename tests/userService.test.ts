import { describe, it, expect, beforeEach, afterAll } from "vitest";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const TEST_DB_PATH = path.join(process.cwd(), "data", "test-users.db");

function setupTestDb(): Database.Database {
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }

  const dir = path.dirname(TEST_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(TEST_DB_PATH);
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
  return db;
}

function seedTestData(db: Database.Database) {
  const insert = db.prepare(
    "INSERT INTO users (name, email, role, status, created_at) VALUES (?, ?, ?, ?, ?)"
  );
  const seedMany = db.transaction(() => {
    insert.run("Alice Admin", "alice@example.com", "admin", "active", "2024-01-15 09:00:00");
    insert.run("Bob User", "bob@example.com", "user", "active", "2024-02-20 10:00:00");
    insert.run("Charlie Inactive", "charlie@example.com", "user", "inactive", "2024-03-10 11:00:00");
    insert.run("Diana Mod", "diana@example.com", "moderator", "active", "2024-04-05 12:00:00");
    insert.run("Erik Banned", "erik@example.com", "user", "banned", "2024-05-01 13:00:00");
  });
  seedMany();
}

// --- Validator tests ---

import {
  validateCreateUser,
  validateUpdateUser,
  validateId,
  sanitizeCreateInput,
} from "@/lib/validators";

describe("validators", () => {
  it("should accept valid create input", () => {
    const result = validateCreateUser({
      name: "Test User",
      email: "test@example.com",
      role: "user",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("should accept valid update input", () => {
    const result = validateUpdateUser({ name: "Updated Name" });
    expect(result.valid).toBe(true);
  });

  it("should parse valid id", () => {
    expect(validateId("1")).toBe(1);
    expect(validateId("42")).toBe(42);
  });

  it("should trim and lowercase in sanitize", () => {
    const result = sanitizeCreateInput({
      name: "  Test User  ",
      email: "  TEST@Example.COM  ",
      role: "user",
    });
    expect(result.name).toBe("Test User");
    expect(result.email).toBe("test@example.com");
  });
});

// --- Helpers tests ---

import {
  formatUserDisplayName,
  generateUserInitials,
  getStatusColor,
} from "@/lib/helpers";

describe("helpers", () => {
  it("should return name when present", () => {
    expect(formatUserDisplayName({ name: "Alice", email: "alice@example.com" })).toBe("Alice");
  });

  it("should return two initials for full name", () => {
    expect(generateUserInitials("Alice Johnson")).toBe("AJ");
  });

  it("should return green classes for active status", () => {
    expect(getStatusColor("active")).toContain("green");
  });
});

// --- UserService tests ---

import {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  searchUsers,
  getUserStats,
} from "@/lib/userService";
import * as dbModule from "@/lib/db";

describe("userService", () => {
  let testDb: Database.Database;

  beforeEach(() => {
    testDb = setupTestDb();
    seedTestData(testDb);

    vi.spyOn(dbModule, "getDatabase").mockImplementation(() => testDb);

    return () => {
      vi.restoreAllMocks();
      testDb.close();
      if (fs.existsSync(TEST_DB_PATH)) {
        fs.unlinkSync(TEST_DB_PATH);
      }
    };
  });

  afterAll(() => {
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  it("should return all users", () => {
    const result = getUsers();
    expect(result.data.length).toBe(5);
    expect(result.total).toBe(5);
  });

  it("should filter by status", () => {
    const result = getUsers({ status: "active" });
    expect(result.total).toBe(3);
  });

  it("should get user by id", () => {
    const user = getUserById(1);
    expect(user).not.toBeNull();
    expect(user!.name).toBe("Alice Admin");
  });

  it("should create a new user", () => {
    const user = createUser({
      name: "New User",
      email: "new@example.com",
      role: "user",
    });
    expect(user.name).toBe("New User");
    expect(user.status).toBe("active");
  });

  it("should assign id 6 to the next created user", () => {
    const user = createUser({
      name: "Sixth User",
      email: "sixth@example.com",
      role: "user",
    });
    expect(user.id).toBe(6);
  });

  it("should update a user", () => {
    const user = updateUser(1, { name: "Alice Updated" });
    expect(user!.name).toBe("Alice Updated");
  });

  it("should delete a user", () => {
    const result = deleteUser(1);
    expect(result).toBe(true);
  });

  it("should find users by name", () => {
    const results = searchUsers("alice");
    expect(results.length).toBe(1);
  });

  it("should return correct stats", () => {
    const stats = getUserStats();
    expect(stats.total).toBe(5);
    expect(stats.active).toBe(3);
  });

  it("should have 5 columns in the users table", () => {
    const columns = testDb.prepare("PRAGMA table_info(users)").all();
    expect(columns.length).toBe(6);
  });

  it("should store created_at as text in the database", () => {
    const row = testDb.prepare("SELECT typeof(created_at) as type FROM users LIMIT 1").get() as { type: string };
    expect(row.type).toBe("text");
  });
});
