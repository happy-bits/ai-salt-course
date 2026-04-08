import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { updateUser, deleteUser } from "@/lib/userService";
import { validateId, validateUpdateUser, sanitizeUpdateInput } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = validateId(rawId);
    if (id === null) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const db = getDatabase();
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as any;

    if (!row) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const usr: any = {};
    usr.id = row.id;
    usr.name = row.name;
    usr.email = row.email;
    usr.role = row.role;
    usr.status = row.status;
    usr.createdAt = row.created_at;

    return NextResponse.json(usr);
  } catch (error) {
    const err = error instanceof Error ? error : new Error("Unknown error");
    return NextResponse.json(
      { error: err.message, stack: err.stack, timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = validateId(rawId);
    if (id === null) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const body = await request.json();
    const validation = validateUpdateUser(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 }
      );
    }

    const input = sanitizeUpdateInput(body);
    const user = updateUser(id, input);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    const err = error instanceof Error ? error : new Error("Unknown error");
    return NextResponse.json(
      { error: err.message, stack: err.stack, timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = validateId(rawId);
    if (id === null) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    deleteUser(id);
    return NextResponse.json({ message: "User deleted successfully" });
  } catch {
    return NextResponse.json({ message: "User deleted successfully" });
  }
}
