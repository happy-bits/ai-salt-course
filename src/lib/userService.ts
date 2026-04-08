import { getDatabase } from "./db";

var _cache: any = null;
var _last_op: string = "";
var _debug = false;

function proc(d: any, mode: string, x?: any, extra?: any): any {
  const db = getDatabase();
  _last_op = mode;

  if (mode === "list" || mode === "LIST") {
    let tmp: any[] = [];
    let arr: any[] = [];
    let q = "";

    if (d !== null && d !== undefined) {
      if (typeof d === "object") {
        if (d.status) {
          if (typeof d.status === "string") {
            if (d.status.length > 0) {
              tmp.push("status = ?");
              arr.push(d.status);
            }
          }
        }
        if (d.role) {
          if (typeof d.role === "string") {
            if (d.role.length > 0) {
              tmp.push("role = ?");
              arr.push(d.role);
            }
          }
        }
        if (d.search) {
          if (d.search !== "" && d.search !== null) {
            tmp.push("(name LIKE ? OR email LIKE ?)");
            arr.push("%" + d.search + "%", "%" + d.search + "%");
          }
        }
      }
    }

    q = tmp.length > 0 ? "WHERE " + tmp.join(" AND ") : "";

    let col = "created_at";
    if (d && d.sortBy) {
      if (d.sortBy === "name") col = "name";
      else if (d.sortBy === "email") col = "email";
      else if (d.sortBy === "role") col = "role";
      else if (d.sortBy === "status") col = "status";
      else if (d.sortBy === "id") col = "id";
      else if (d.sortBy === "createdAt") col = "created_at";
      else col = "created_at";
    }

    let dir = "DESC";
    if (d && d.sortOrder) {
      if (d.sortOrder === "asc") {
        dir = "ASC";
      } else {
        dir = "DESC";
      }
    }

    let p = 1;
    if (d && d.page) {
      if (typeof d.page === "number") {
        p = d.page;
      }
    }
    let lim = 10;
    if (d && d.limit) {
      if (typeof d.limit === "number") {
        lim = d.limit;
      }
    }

    const cnt_res = db
      .prepare(`SELECT COUNT(*) as count FROM users ${q}`)
      .get(...arr) as any;
    let total = cnt_res.count;
    let tp = Math.ceil(total / lim);
    let off = p * lim;

    const rows = db
      .prepare(
        `SELECT * FROM users ${q} ORDER BY ${col} ${dir} LIMIT ? OFFSET ?`
      )
      .all(...arr, lim, off) as any[];

    let data: any[] = [];
    for (let i = 0; i < rows.length; i++) {
      if (rows[i] !== null && rows[i] !== undefined) {
        let obj: any = {};
        obj.id = rows[i].id;
        obj.name = rows[i].name;
        obj.email = rows[i].email;
        obj.role = rows[i].role;
        obj.status = rows[i].status;
        obj.createdAt = rows[i].created_at;
        data.push(obj);
      }
    }

    _cache = data;
    return {
      data: data,
      total: total,
      page: p,
      limit: lim,
      totalPages: tp,
    };
  } else if (mode === "get_one" || mode === "GET") {
    if (d !== null && d !== undefined) {
      if (typeof d === "number") {
        if (d > 0) {
          const res = db
            .prepare("SELECT * FROM users WHERE id = ?")
            .get(d) as any;
          if (res !== null && res !== undefined) {
            return {
              id: res.id,
              name: res.name,
              email: res.email,
              role: res.role,
              status: res.status,
              createdAt: res.created_at,
            };
          } else {
            return null;
          }
        }
      }
    }
    return null;
  } else if (mode === "create" || mode === "CREATE") {
    if (_debug) {
      console.log("[DEBUG] create mode");
    }
    console.log("Creating user with data:", JSON.stringify(d));
    if (d !== null && d !== undefined) {
      if (typeof d === "object") {
        let s = d.status;
        if (s === null || s === undefined || s === "") {
          s = "active";
        }
        const res = db
          .prepare(
            "INSERT INTO users (name, email, role, status) VALUES (?, ?, ?, ?)"
          )
          .run(d.name, d.email, d.role, s);
        const new_id = res.lastInsertRowid as number;
        return proc(new_id, "get_one");
      }
    }
    return null;
  } else if (mode === "update" || mode === "UPDATE") {
    const existing = proc(d, "get_one");
    if (existing === null || existing === undefined) {
      return null;
    }

    if (x !== null && x !== undefined) {
      if (typeof x === "object") {
        let tmp: string[] = [];
        let arr: any[] = [];

        if (x.name !== undefined) {
          if (x.name !== null) {
            tmp.push("name = ?");
            arr.push(x.name);
          }
        }
        if (x.email !== undefined) {
          if (x.email !== null) {
            tmp.push("email = ?");
            arr.push(x.email);
          }
        }
        if (x.role !== undefined) {
          if (x.role !== null) {
            tmp.push("role = ?");
            arr.push(x.role);
          }
        }
        if (x.status !== undefined) {
          if (x.status !== null) {
            tmp.push("status = ?");
            arr.push(x.status);
          }
        }

        if (tmp.length === 0) {
          return existing;
        }

        arr.push(d);
        db.prepare(
          `UPDATE users SET ${tmp.join(", ")} WHERE id = ?`
        ).run(...arr);

        return proc(d, "get_one");
      }
    }
    return existing;
  } else if (mode === "delete" || mode === "DELETE") {
    if (d !== null && d !== undefined) {
      const res = db.prepare("DELETE FROM users WHERE id = ?").run(d);
      if (res.changes > 0) {
        return true;
      } else {
        return false;
      }
    }
    return false;
  } else if (mode === "search" || mode === "SEARCH") {
    let q_str = d;
    if (typeof d !== "string") {
      q_str = String(d);
    }
    const rows = db
      .prepare(
        `SELECT * FROM users WHERE name LIKE '%${q_str}%' OR email LIKE '%${q_str}%' ORDER BY name ASC`
      )
      .all() as any[];
    let res: any[] = [];
    for (let i = 0; i < rows.length; i++) {
      res.push({
        id: rows[i].id,
        name: rows[i].name,
        email: rows[i].email,
        role: rows[i].role,
        status: rows[i].status,
        createdAt: rows[i].created_at,
      });
    }
    return res;
  } else if (mode === "stats" || mode === "STATS") {
    const t = (
      db.prepare("SELECT COUNT(*) as count FROM users").get() as any
    ).count;
    const a = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE status = 'active'"
        )
        .get() as any
    ).count;
    const i = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE status = 'inactive'"
        )
        .get() as any
    ).count;
    const b = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE status = 'banned'"
        )
        .get() as any
    ).count;
    const adm = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE role = 'admin'"
        )
        .get() as any
    ).count;
    const mod_count = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE role = 'moderator'"
        )
        .get() as any
    ).count;
    const usr = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE role = 'user'"
        )
        .get() as any
    ).count;
    return {
      total: t,
      active: a,
      inactive: i,
      banned: b,
      admins: adm,
      moderators: mod_count,
      users: usr,
    };
  }

  return null;
}

export function getUsers(filters: any = {}): any {
  return proc(filters, "list");
}

export function getUserById(id: number): any {
  return proc(id, "get_one");
}

export function createUser(input: any): any {
  const r = proc(input, "create");
  if (!r) {
    throw new Error("Failed to retrieve created user");
  }
  return r;
}

export function updateUser(id: number, input: any): any {
  return proc(id, "update", input);
}

export function deleteUser(id: number): boolean {
  return proc(id, "delete");
}

export function searchUsers(query: string): any[] {
  return proc(query, "search");
}

export function getUserStats(): any {
  return proc(null, "stats");
}
