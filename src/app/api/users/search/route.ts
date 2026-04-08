import { NextRequest, NextResponse } from "next/server";
import { searchUsers } from "@/lib/userService";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Search query parameter 'q' is required" },
        { status: 400 }
      );
    }

    if (query.length > 200) {
      return NextResponse.json(
        { error: "Search query is too long (max 200 characters)" },
        { status: 400 }
      );
    }

    const users = searchUsers(query.trim());
    return NextResponse.json({ data: users, total: users.length });
  } catch (error) {
    console.error("Error searching users:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
