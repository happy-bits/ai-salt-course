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
  sanitizeUpdateInput,
} from "@/lib/validators";

describe("validators", () => {
  describe("validateCreateUser", () => {
    it("should accept valid input", () => {
      const result = validateCreateUser({
        name: "Test User",
        email: "test@example.com",
        role: "user",
      });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should accept valid input with optional status", () => {
      const result = validateCreateUser({
        name: "Test User",
        email: "test@example.com",
        role: "admin",
        status: "inactive",
      });
      expect(result.valid).toBe(true);
    });

    it("should reject null input", () => {
      const result = validateCreateUser(null);
      expect(result.valid).toBe(false);
      expect(result.errors[0].field).toBe("body");
    });

    it("should reject empty name", () => {
      const result = validateCreateUser({
        name: "",
        email: "test@example.com",
        role: "user",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "name")).toBe(true);
    });

    it("should reject whitespace-only name", () => {
      const result = validateCreateUser({
        name: "   ",
        email: "test@example.com",
        role: "user",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "name")).toBe(true);
    });

    it("should reject name exceeding max length", () => {
      const result = validateCreateUser({
        name: "a".repeat(101),
        email: "test@example.com",
        role: "user",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "name")).toBe(true);
    });

    it("should reject missing email", () => {
      const result = validateCreateUser({ name: "Test", role: "user" });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "email")).toBe(true);
    });

    it("should reject invalid email format", () => {
      const result = validateCreateUser({
        name: "Test",
        email: "not-an-email",
        role: "user",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "email")).toBe(true);
    });

    it("should reject missing role", () => {
      const result = validateCreateUser({
        name: "Test",
        email: "test@example.com",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "role")).toBe(true);
    });

    it("should reject invalid role", () => {
      const result = validateCreateUser({
        name: "Test",
        email: "test@example.com",
        role: "superadmin",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "role")).toBe(true);
    });

    it("should reject invalid status", () => {
      const result = validateCreateUser({
        name: "Test",
        email: "test@example.com",
        role: "user",
        status: "deleted",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.field === "status")).toBe(true);
    });

    it("should collect multiple errors at once", () => {
      const result = validateCreateUser({
        name: "",
        email: "bad",
        role: "invalid",
      });
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe("validateUpdateUser", () => {
    it("should accept valid partial update", () => {
      const result = validateUpdateUser({ name: "Updated Name" });
      expect(result.valid).toBe(true);
    });

    it("should reject empty update (no fields)", () => {
      const result = validateUpdateUser({});
      expect(result.valid).toBe(false);
    });

    it("should reject invalid email in update", () => {
      const result = validateUpdateUser({ email: "not-valid" });
      expect(result.valid).toBe(false);
    });

    it("should accept valid status update", () => {
      const result = validateUpdateUser({ status: "banned" });
      expect(result.valid).toBe(true);
    });

    it("should reject invalid role in update", () => {
      const result = validateUpdateUser({ role: "overlord" });
      expect(result.valid).toBe(false);
    });
  });

  describe("validateId", () => {
    it("should accept valid positive integer string", () => {
      expect(validateId("1")).toBe(1);
      expect(validateId("42")).toBe(42);
      expect(validateId("999")).toBe(999);
    });

    it("should reject zero", () => {
      expect(validateId("0")).toBeNull();
    });

    it("should reject negative numbers", () => {
      expect(validateId("-1")).toBeNull();
    });

    it("should reject non-numeric strings", () => {
      expect(validateId("abc")).toBeNull();
      expect(validateId("")).toBeNull();
    });

    it("should reject floating point strings", () => {
      expect(validateId("1.5")).toBeNull();
    });

    it("should reject strings with leading zeros", () => {
      expect(validateId("01")).toBeNull();
    });
  });

  describe("sanitizeCreateInput", () => {
    it("should trim name and lowercase email", () => {
      const result = sanitizeCreateInput({
        name: "  Test User  ",
        email: "  TEST@Example.COM  ",
        role: "user",
      });
      expect(result.name).toBe("Test User");
      expect(result.email).toBe("test@example.com");
    });

    it("should default status to active", () => {
      const result = sanitizeCreateInput({
        name: "Test",
        email: "test@example.com",
        role: "user",
      });
      expect(result.status).toBe("active");
    });
  });

  describe("sanitizeUpdateInput", () => {
    it("should only include provided fields", () => {
      const result = sanitizeUpdateInput({ name: "Updated" });
      expect(result.name).toBe("Updated");
      expect(result.email).toBeUndefined();
      expect(result.role).toBeUndefined();
    });
  });
});

// --- Helpers tests ---

import {
  formatUserDisplayName,
  generateUserInitials,
  calculateAccountAge,
  getStatusColor,
  getRoleColor,
  formatDate,
} from "@/lib/helpers";

describe("helpers", () => {
  describe("formatUserDisplayName", () => {
    it("should return name when present", () => {
      expect(formatUserDisplayName({ name: "Alice", email: "alice@example.com" })).toBe("Alice");
    });

    it("should return email when name is empty", () => {
      expect(formatUserDisplayName({ name: "", email: "alice@example.com" })).toBe(
        "alice@example.com"
      );
    });

    it("should return email when name is whitespace", () => {
      expect(formatUserDisplayName({ name: "   ", email: "alice@example.com" })).toBe(
        "alice@example.com"
      );
    });
  });

  describe("generateUserInitials", () => {
    it("should return two initials for full name", () => {
      expect(generateUserInitials("Alice Johnson")).toBe("AJ");
    });

    it("should return one initial for single name", () => {
      expect(generateUserInitials("Alice")).toBe("A");
    });

    it("should handle three-part names using first and last", () => {
      expect(generateUserInitials("Alice B Johnson")).toBe("AJ");
    });

    it("should return ? for empty string", () => {
      expect(generateUserInitials("")).toBe("?");
    });

    it("should uppercase initials", () => {
      expect(generateUserInitials("alice johnson")).toBe("AJ");
    });
  });

  describe("calculateAccountAge", () => {
    it("should return 'Today' for today's date", () => {
      const now = new Date().toISOString();
      const result = calculateAccountAge(now);
      expect(result.days).toBe(0);
      expect(result.label).toBe("Today");
    });

    it("should return correct days for past date", () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
      const result = calculateAccountAge(twoDaysAgo);
      expect(result.days).toBe(2);
      expect(result.label).toBe("2 days ago");
    });

    it("should use months for 30+ days", () => {
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
      const result = calculateAccountAge(sixtyDaysAgo);
      expect(result.label).toContain("month");
    });

    it("should use years for 365+ days", () => {
      const fourHundredDaysAgo = new Date(
        Date.now() - 400 * 24 * 60 * 60 * 1000
      ).toISOString();
      const result = calculateAccountAge(fourHundredDaysAgo);
      expect(result.label).toContain("year");
    });
  });

  describe("getStatusColor", () => {
    it("should return green classes for active", () => {
      expect(getStatusColor("active")).toContain("green");
    });

    it("should return yellow classes for inactive", () => {
      expect(getStatusColor("inactive")).toContain("yellow");
    });

    it("should return red classes for banned", () => {
      expect(getStatusColor("banned")).toContain("red");
    });
  });

  describe("getRoleColor", () => {
    it("should return purple classes for admin", () => {
      expect(getRoleColor("admin")).toContain("purple");
    });

    it("should return blue classes for moderator", () => {
      expect(getRoleColor("moderator")).toContain("blue");
    });

    it("should return gray classes for user", () => {
      expect(getRoleColor("user")).toContain("gray");
    });
  });

  describe("formatDate", () => {
    it("should format date string", () => {
      const result = formatDate("2024-06-15 10:30:00");
      expect(result).toContain("Jun");
      expect(result).toContain("15");
      expect(result).toContain("2024");
    });
  });
});

// --- UserService tests (integration with real SQLite) ---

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

    // Override getDatabase to return test db
    const originalGetDatabase = dbModule.getDatabase;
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

  describe("getUsers", () => {
    it("should return paginated users with defaults", () => {
      const result = getUsers();
      expect(result.data.length).toBe(5);
      expect(result.total).toBe(5);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("should respect pagination parameters", () => {
      const result = getUsers({ page: 1, limit: 2 });
      expect(result.data.length).toBe(2);
      expect(result.totalPages).toBe(3);
    });

    it("should return empty data for page beyond total", () => {
      const result = getUsers({ page: 100, limit: 10 });
      expect(result.data.length).toBe(0);
    });

    it("should filter by status", () => {
      const result = getUsers({ status: "active" });
      expect(result.data.every((u) => u.status === "active")).toBe(true);
      expect(result.total).toBe(3);
    });

    it("should filter by role", () => {
      const result = getUsers({ role: "admin" });
      expect(result.data.every((u) => u.role === "admin")).toBe(true);
      expect(result.total).toBe(1);
    });

    it("should search by name", () => {
      const result = getUsers({ search: "alice" });
      expect(result.total).toBe(1);
      expect(result.data[0].name).toBe("Alice Admin");
    });

    it("should search by email", () => {
      const result = getUsers({ search: "diana@" });
      expect(result.total).toBe(1);
    });

    it("should combine filters", () => {
      const result = getUsers({ status: "active", role: "user" });
      expect(result.total).toBe(1);
      expect(result.data[0].name).toBe("Bob User");
    });

    it("should sort by name ascending", () => {
      const result = getUsers({ sortBy: "name", sortOrder: "asc" });
      expect(result.data[0].name).toBe("Alice Admin");
      expect(result.data[4].name).toBe("Erik Banned");
    });

    it("should sort by created_at descending by default", () => {
      const result = getUsers();
      const dates = result.data.map((u) => new Date(u.createdAt).getTime());
      for (let i = 1; i < dates.length; i++) {
        expect(dates[i]).toBeLessThanOrEqual(dates[i - 1]);
      }
    });

    it("should return correct totalPages", () => {
      const result = getUsers({ limit: 2 });
      expect(result.totalPages).toBe(3);
    });

    it("should calculate correct offset for page 2", () => {
      const page1 = getUsers({ page: 1, limit: 2, sortBy: "id", sortOrder: "asc" });
      const page2 = getUsers({ page: 2, limit: 2, sortBy: "id", sortOrder: "asc" });
      expect(page1.data[0].id).not.toBe(page2.data[0].id);
    });
  });

  describe("getUserById", () => {
    it("should return user for valid id", () => {
      const user = getUserById(1);
      expect(user).not.toBeNull();
      expect(user!.name).toBe("Alice Admin");
      expect(user!.email).toBe("alice@example.com");
    });

    it("should return null for non-existent id", () => {
      const user = getUserById(999);
      expect(user).toBeNull();
    });

    it("should return correct user fields", () => {
      const user = getUserById(1);
      expect(user).toMatchObject({
        id: 1,
        name: "Alice Admin",
        email: "alice@example.com",
        role: "admin",
        status: "active",
      });
      expect(user!.createdAt).toBeDefined();
    });
  });

  describe("createUser", () => {
    it("should create user and return it with id", () => {
      const user = createUser({
        name: "New User",
        email: "new@example.com",
        role: "user",
      });
      expect(user.id).toBe(6);
      expect(user.name).toBe("New User");
      expect(user.email).toBe("new@example.com");
      expect(user.role).toBe("user");
      expect(user.status).toBe("active");
    });

    it("should default status to active", () => {
      const user = createUser({
        name: "Default Status",
        email: "default@example.com",
        role: "user",
      });
      expect(user.status).toBe("active");
    });

    it("should respect explicit status", () => {
      const user = createUser({
        name: "Inactive User",
        email: "inactive@example.com",
        role: "user",
        status: "inactive",
      });
      expect(user.status).toBe("inactive");
    });

    it("should throw on duplicate email", () => {
      expect(() =>
        createUser({
          name: "Duplicate",
          email: "alice@example.com",
          role: "user",
        })
      ).toThrow();
    });

    it("should increment id for each new user", () => {
      const user1 = createUser({ name: "A", email: "a@example.com", role: "user" });
      const user2 = createUser({ name: "B", email: "b@example.com", role: "user" });
      expect(user2.id).toBe(user1.id + 1);
    });
  });

  describe("updateUser", () => {
    it("should update name only", () => {
      const user = updateUser(1, { name: "Alice Updated" });
      expect(user).not.toBeNull();
      expect(user!.name).toBe("Alice Updated");
      expect(user!.email).toBe("alice@example.com");
    });

    it("should update multiple fields", () => {
      const user = updateUser(1, { name: "Updated", status: "inactive" });
      expect(user!.name).toBe("Updated");
      expect(user!.status).toBe("inactive");
    });

    it("should return null for non-existent user", () => {
      const result = updateUser(999, { name: "Ghost" });
      expect(result).toBeNull();
    });

    it("should throw on duplicate email update", () => {
      expect(() => updateUser(1, { email: "bob@example.com" })).toThrow();
    });

    it("should preserve unchanged fields", () => {
      const before = getUserById(1)!;
      updateUser(1, { name: "Changed" });
      const after = getUserById(1)!;
      expect(after.email).toBe(before.email);
      expect(after.role).toBe(before.role);
      expect(after.status).toBe(before.status);
    });
  });

  describe("deleteUser", () => {
    it("should delete existing user and return true", () => {
      const result = deleteUser(1);
      expect(result).toBe(true);
      expect(getUserById(1)).toBeNull();
    });

    it("should return false for non-existent user", () => {
      const result = deleteUser(999);
      expect(result).toBe(false);
    });

    it("should not affect other users", () => {
      deleteUser(1);
      expect(getUserById(2)).not.toBeNull();
      expect(getUserById(3)).not.toBeNull();
    });

    it("should reduce total count", () => {
      const before = getUsers().total;
      deleteUser(1);
      const after = getUsers().total;
      expect(after).toBe(before - 1);
    });
  });

  describe("searchUsers", () => {
    it("should find users by name substring", () => {
      const results = searchUsers("alice");
      expect(results.length).toBe(1);
      expect(results[0].name).toBe("Alice Admin");
    });

    it("should find users by email substring", () => {
      const results = searchUsers("diana@");
      expect(results.length).toBe(1);
    });

    it("should be case-insensitive", () => {
      const results = searchUsers("ALICE");
      expect(results.length).toBe(1);
    });

    it("should return empty for no matches", () => {
      const results = searchUsers("zzzznonexistent");
      expect(results.length).toBe(0);
    });

    it("should return results sorted by name", () => {
      const results = searchUsers("e");
      const names = results.map((u) => u.name);
      const sorted = [...names].sort();
      expect(names).toEqual(sorted);
    });
  });

  describe("getUserStats", () => {
    it("should return correct total", () => {
      const stats = getUserStats();
      expect(stats.total).toBe(5);
    });

    it("should return correct status counts", () => {
      const stats = getUserStats();
      expect(stats.active).toBe(3);
      expect(stats.inactive).toBe(1);
      expect(stats.banned).toBe(1);
    });

    it("should return correct role counts", () => {
      const stats = getUserStats();
      expect(stats.admins).toBe(1);
      expect(stats.moderators).toBe(1);
      expect(stats.users).toBe(3);
    });

    it("should reflect changes after create", () => {
      createUser({ name: "New", email: "new@test.com", role: "admin", status: "banned" });
      const stats = getUserStats();
      expect(stats.total).toBe(6);
      expect(stats.admins).toBe(2);
      expect(stats.banned).toBe(2);
    });

    it("should reflect changes after delete", () => {
      deleteUser(1);
      const stats = getUserStats();
      expect(stats.total).toBe(4);
      expect(stats.admins).toBe(0);
    });
  });
});
