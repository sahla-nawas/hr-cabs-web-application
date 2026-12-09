import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const ROLES = ["CUSTOMER", "DRIVER", "OPERATIONS", "CUSTOMER_SUPPORT"];

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
      },
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error("Get admin user list error:", error);
    return NextResponse.json({ message: "Unable to retrieve user accounts." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const {
    userId: rawUserId,
    role: requestedRole,
    accountStatus: requestedStatus,
  } = body as Record<string, unknown>;
  const userId = Number(rawUserId);
  let role: string | undefined;
  let accountStatus: string | undefined;

  if (requestedRole !== undefined) {
    if (typeof requestedRole !== "string" || !ROLES.includes(requestedRole)) {
      return NextResponse.json({ message: "Provide a valid user, role, or account status." }, { status: 400 });
    }
    role = requestedRole;
  }

  if (requestedStatus !== undefined) {
    if (
      typeof requestedStatus !== "string" ||
      !["ACTIVE", "INACTIVE", "REJECTED"].includes(requestedStatus)
    ) {
      return NextResponse.json({ message: "Provide a valid user, role, or account status." }, { status: 400 });
    }
    accountStatus = requestedStatus;
  }

  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    (role === undefined && accountStatus === undefined)
  ) {
    return NextResponse.json({ message: "Provide a valid user, role, or account status." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const currentUser = await transaction.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, role: true, accountStatus: true },
      });

      if (!currentUser || currentUser.role === "ADMIN") {
        return { status: "unavailable" as const };
      }

      if (
        accountStatus === "REJECTED" &&
        currentUser.accountStatus !== "PENDING"
      ) {
        return { status: "invalid-rejection" as const };
      }

      const updated = await transaction.user.update({
        where: { id: userId },
        data: {
          ...(role !== undefined ? { role } : {}),
          ...(accountStatus !== undefined ? { accountStatus } : {}),
        },
        select: { id: true, name: true, email: true, role: true, accountStatus: true },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action: "USER_ACCOUNT_UPDATED",
          entityType: "User",
          entityId: String(userId),
          details: JSON.stringify({
            before: { role: currentUser.role, accountStatus: currentUser.accountStatus },
            after: { role: updated.role, accountStatus: updated.accountStatus },
          }),
        },
      });

      return { status: "updated" as const, user: updated };
    });

    if (result.status === "unavailable") {
      return NextResponse.json(
        { message: "User account not found or cannot be changed." },
        { status: 404 }
      );
    }

    if (result.status === "invalid-rejection") {
      return NextResponse.json(
        { message: "Only pending accounts can be rejected." },
        { status: 400 }
      );
    }

    return NextResponse.json({ user: result.user }, { status: 200 });
  } catch (error) {
    console.error("Update admin user account error:", error);
    return NextResponse.json({ message: "Unable to update this user account." }, { status: 500 });
  }
}
