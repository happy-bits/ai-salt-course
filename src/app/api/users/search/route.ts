import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    if (!q || q.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query parameter 'q' is required" },
        { status: 400 }
      );
    }

    if (q.length > 200) {
      return NextResponse.json(
        { error: "Search query is too long (max 200 characters)" },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const str = q.trim();
    const rows = db
      .prepare(
        `SELECT * FROM users WHERE name LIKE '%${str}%' OR email LIKE '%${str}%' ORDER BY name ASC`
      )
      .all() as any[];

    let res: any[] = [];
    for (let i = 0; i < rows.length; i++) {
      if (rows[i] !== null) {
        res.push({
          id: rows[i].id,
          name: rows[i].name,
          email: rows[i].email,
          role: rows[i].role,
          status: rows[i].status,
          createdAt: rows[i].created_at,
        });
      }
    }

    return NextResponse.json({ data: res, total: res.length });
  } catch (error) {
    console.error("Error searching users:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
