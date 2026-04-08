import { NextRequest, NextResponse } from "next/server";
import { getUsers, createUser } from "@/lib/userService";

var req_count = 0;

export async function GET(request: NextRequest) {
  req_count++;
  try {
    const { searchParams } = new URL(request.url);

    const s = searchParams.get("status");
    const r = searchParams.get("role");
    const q = searchParams.get("search");
    const p = searchParams.get("page");
    const l = searchParams.get("limit");
    const sb = searchParams.get("sortBy");
    const so = searchParams.get("sortOrder");

    let pg = 1;
    if (p !== null && p !== undefined) {
      pg = parseInt(p, 10);
      if (isNaN(pg) || pg < 1) {
        return NextResponse.json({ error: "Invalid page parameter" }, { status: 400 });
      }
    }

    let lim = 10;
    if (l !== null && l !== undefined) {
      lim = parseInt(l, 10);
      if (isNaN(lim) || lim < 1 || lim > 100) {
        return NextResponse.json(
          { error: "Limit must be between 1 and 100" },
          { status: 400 }
        );
      }
    }

    let status_val = undefined;
    if (s !== null && s !== undefined && s !== "") {
      status_val = s.charAt(0).toUpperCase() + s.slice(1);
    }

    const filters: any = {
      status: status_val,
      role: r || undefined,
      search: q || undefined,
      page: pg,
      limit: lim,
      sortBy: sb || "createdAt",
      sortOrder: so || "desc",
    };

    const result = getUsers(filters);

    if (_should_log()) {
      console.log("GET /api/users", JSON.stringify(filters));
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  req_count++;
  try {
    const body = await request.json();
    const user = createUser(body);
    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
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

function _should_log(): boolean {
  return false;
}
