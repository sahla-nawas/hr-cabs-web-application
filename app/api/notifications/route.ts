import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ audience: "ALL" }, { audience: session.role }],
      },
      select: { id: true, title: true, body: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("Get user notifications error:", error);
    return NextResponse.json({ message: "Unable to retrieve notifications." }, { status: 500 });
  }
}
