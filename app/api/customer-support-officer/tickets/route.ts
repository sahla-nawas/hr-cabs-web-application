import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  }

  if (session.role !== "CUSTOMER_SUPPORT" && session.role !== "ADMIN") {
    return NextResponse.json({ message: "Access denied." }, { status: 403 });
  }

  try {
    const tickets = await prisma.supportTicket.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("Get customer support tickets error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve support tickets." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  }

  if (session.role !== "CUSTOMER_SUPPORT" && session.role !== "ADMIN") {
    return NextResponse.json({ message: "Access denied." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const ticketId = Number(body.ticketId);
    const status = body.status;

    if (!Number.isInteger(ticketId) || !["Pending", "In Progress", "Resolved"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid ticket status update." },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status },
    });

    return NextResponse.json({ ticket }, { status: 200 });
  } catch (error) {
    console.error("Update customer support ticket error:", error);
    return NextResponse.json(
      { message: "Unable to update the support ticket." },
      { status: 500 }
    );
  }
}
