import { NextRequest, NextResponse } from "next/server";
import { getUsers, createUser } from "@/lib/userService";
import {
  validateCreateUser,
  sanitizeCreateInput,
} from "@/lib/validators";
import type { UserFilters } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const filters: UserFilters = {
      status: searchParams.get("status") || undefined,
      role: searchParams.get("role") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.has("page") ? parseInt(searchParams.get("page")!, 10) : 1,
      limit: searchParams.has("limit") ? parseInt(searchParams.get("limit")!, 10) : 10,
      sortBy: searchParams.get("sortBy") || "createdAt",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
    };

    if (filters.page && (isNaN(filters.page) || filters.page < 1)) {
      return NextResponse.json({ error: "Invalid page parameter" }, { status: 400 });
    }
    if (filters.limit && (isNaN(filters.limit) || filters.limit < 1 || filters.limit > 100)) {
      return NextResponse.json(
        { error: "Limit must be between 1 and 100" },
        { status: 400 }
      );
    }

    const result = getUsers(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validation = validateCreateUser(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 }
      );
    }

    const input = sanitizeCreateInput(body);
    const user = createUser(input);

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }
    console.error("Error creating user:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
