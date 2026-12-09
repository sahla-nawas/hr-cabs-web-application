import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const AUDIENCES = ["ALL", "CUSTOMER", "CUSTOMER_SUPPORT", "OPERATIONS", "DRIVER"];
const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"];

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const notifications = await prisma.notification.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: { createdBy: { select: { id: true, name: true } } },
    });
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    console.error("Get admin notifications error:", error);
    return NextResponse.json({ message: "Unable to retrieve notifications." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: { title?: unknown; body?: unknown; audience?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (
    typeof body.title !== "string" ||
    !body.title.trim() ||
    body.title.trim().length > 120 ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 4000 ||
    (body.audience !== undefined &&
      (typeof body.audience !== "string" || !AUDIENCES.includes(body.audience))) ||
    (body.status !== undefined &&
      (typeof body.status !== "string" || !STATUSES.includes(body.status)))
  ) {
    return NextResponse.json({ message: "Enter a valid title, message, audience, and status." }, { status: 400 });
  }

  const audience = typeof body.audience === "string" ? body.audience : "ALL";
  const status = typeof body.status === "string" ? body.status : "PUBLISHED";
  const title = body.title.trim();
  const message = body.body.trim();

  try {
    const notification = await prisma.$transaction(async (transaction) => {
      const created = await transaction.notification.create({
        data: {
          title,
          body: message,
          audience,
          status,
          createdById: authorization.session.userId,
        },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action: "NOTIFICATION_CREATED",
          entityType: "Notification",
          entityId: String(created.id),
          details: JSON.stringify({ title: created.title, audience, status }),
        },
      });

      return created;
    });

    return NextResponse.json({ notification }, { status: 201 });
  } catch (error) {
    console.error("Create admin notification error:", error);
    return NextResponse.json({ message: "Unable to create notification." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: { id?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0 || typeof body.status !== "string" || !STATUSES.includes(body.status)) {
    return NextResponse.json({ message: "Provide a valid notification and status." }, { status: 400 });
  }

  try {
    const notification = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.notification.update({
        where: { id },
        data: { status: body.status as string },
      });
      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action: "NOTIFICATION_STATUS_UPDATED",
          entityType: "Notification",
          entityId: String(id),
          details: JSON.stringify({ status: updated.status }),
        },
      });
      return updated;
    });

    return NextResponse.json({ notification }, { status: 200 });
  } catch (error) {
    console.error("Update admin notification error:", error);
    return NextResponse.json({ message: "Unable to update notification." }, { status: 500 });
  }
}
