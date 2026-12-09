import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function getAdminSession() {
  const session = await getSession();

  if (!session) {
    return {
      error: NextResponse.json({ message: "Please log in first." }, { status: 401 }),
    };
  }

  if (session.role !== "ADMIN") {
    return {
      error: NextResponse.json({ message: "Access denied." }, { status: 403 }),
    };
  }

  return { session };
}
