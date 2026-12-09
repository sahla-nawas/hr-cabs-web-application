import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const officers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER_SUPPORT",
        accountStatus: "PENDING",
      },
      select: {
        id: true,
        name: true,
        email: true,
        accountStatus: true,
      },
      orderBy: { id: "asc" },
    });

    return NextResponse.json({ officers }, { status: 200 });
  } catch (error) {
    console.error("Get pending support officers error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve pending support officer accounts." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: { userId?: unknown; decision?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const userId = Number(body.userId);
  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    (body.decision !== "approve" && body.decision !== "reject")
  ) {
    return NextResponse.json(
      { message: "Provide a valid account and approval decision." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.$transaction(async (transaction) => {
      const result = await transaction.user.updateMany({
        where: {
          id: userId,
          role: "CUSTOMER_SUPPORT",
          accountStatus: "PENDING",
        },
        data: {
          accountStatus: body.decision === "approve" ? "ACTIVE" : "REJECTED",
        },
      });

      if (result.count === 0) return false;

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action: body.decision === "approve" ? "SUPPORT_OFFICER_APPROVED" : "SUPPORT_OFFICER_REJECTED",
          entityType: "User",
          entityId: String(userId),
          details: JSON.stringify({ accountStatus: body.decision === "approve" ? "ACTIVE" : "REJECTED" }),
        },
      });

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { message: "This pending support officer account was not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message:
          body.decision === "approve"
            ? "Support officer account approved."
            : "Support officer account rejected.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Review support officer account error:", error);
    return NextResponse.json(
      { message: "Unable to update the support officer account." },
      { status: 500 }
    );
  }
}
