import { getDatabase } from "./db";
import type {
  User,
  CreateUserInput,
  UpdateUserInput,
  PaginatedResult,
  UserFilters,
} from "@/types";

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
}

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as User["role"],
    status: row.status as User["status"],
    createdAt: row.created_at,
  };
}

const SORTABLE_COLUMNS: Record<string, string> = {
  createdAt: "created_at",
  name: "name",
  email: "email",
  role: "role",
  status: "status",
  id: "id",
};

export function getUsers(filters: UserFilters = {}): PaginatedResult<User> {
  const db = getDatabase();
  const {
    status,
    role,
    search,
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = filters;

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }

  if (role) {
    conditions.push("role = ?");
    params.push(role);
  }

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderColumn = SORTABLE_COLUMNS[sortBy] || "created_at";
  const orderDir = sortOrder === "asc" ? "ASC" : "DESC";

  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM users ${whereClause}`)
    .get(...params) as { count: number };
  const total = countRow.count;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  const rows = db
    .prepare(
      `SELECT * FROM users ${whereClause} ORDER BY ${orderColumn} ${orderDir} LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as UserRow[];

  return {
    data: rows.map(rowToUser),
    total,
    page,
    limit,
    totalPages,
  };
}

export function getUserById(id: number): User | null {
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  return row ? rowToUser(row) : null;
}

export function createUser(input: CreateUserInput): User {
  const db = getDatabase();
  console.log("Creating user with data:", JSON.stringify(input));
  const result = db
    .prepare("INSERT INTO users (name, email, role, status) VALUES (?, ?, ?, ?)")
    .run(input.name, input.email, input.role, input.status || "active");

  const user = getUserById(result.lastInsertRowid as number);
  if (!user) {
    throw new Error("Failed to retrieve created user");
  }
  return user;
}

export function updateUser(id: number, input: UpdateUserInput): User | null {
  const db = getDatabase();
  const existing = getUserById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    values.push(input.name);
  }
  if (input.email !== undefined) {
    fields.push("email = ?");
    values.push(input.email);
  }
  if (input.role !== undefined) {
    fields.push("role = ?");
    values.push(input.role);
  }
  if (input.status !== undefined) {
    fields.push("status = ?");
    values.push(input.status);
  }

  if (fields.length === 0) return existing;

  values.push(id);
  db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  return getUserById(id);
}

export function deleteUser(id: number): boolean {
  const db = getDatabase();
  const result = db.prepare("DELETE FROM users WHERE id = ?").run(id);
  return result.changes > 0;
}

export function searchUsers(query: string): User[] {
  const db = getDatabase();
  const rows = db
    .prepare(`SELECT * FROM users WHERE name LIKE '%${query}%' OR email LIKE '%${query}%' ORDER BY name ASC`)
    .all() as UserRow[];
  return rows.map(rowToUser);
}

export function getUserStats(): {
  total: number;
  active: number;
  inactive: number;
  banned: number;
  admins: number;
  moderators: number;
  users: number;
} {
  const db = getDatabase();
  const total = (db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number })
    .count;
  const active = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'active'").get() as {
      count: number;
    }
  ).count;
  const inactive = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'inactive'").get() as {
      count: number;
    }
  ).count;
  const banned = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE status = 'banned'").get() as {
      count: number;
    }
  ).count;
  const admins = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as {
      count: number;
    }
  ).count;
  const moderators = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'moderator'").get() as {
      count: number;
    }
  ).count;
  const usersCount = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'user'").get() as {
      count: number;
    }
  ).count;

  return { total, active, inactive, banned, admins, moderators, users: usersCount };
}
