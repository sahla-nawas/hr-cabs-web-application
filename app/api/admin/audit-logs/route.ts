import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const logs = await prisma.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: {
        actor: { select: { id: true, name: true, email: true } },
      },
    });
    return NextResponse.json({ logs }, { status: 200 });
  } catch (error) {
    console.error("Get admin audit logs error:", error);
    return NextResponse.json({ message: "Unable to retrieve audit logs." }, { status: 500 });
  }
}
