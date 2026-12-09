import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const accounts = await prisma.user.findMany({
      where: {
        role: "OPERATIONS",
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

    return NextResponse.json({ accounts }, { status: 200 });
  } catch (error) {
    console.error("Get pending Operations Manager registrations error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve pending Operations Manager registrations." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 }
    );
  }

  const { userId: requestedUserId, decision } = body as Record<
    string,
    unknown
  >;
  const userId = Number(requestedUserId);
  if (
    !Number.isInteger(userId) ||
    userId <= 0 ||
    (decision !== "approve" && decision !== "reject")
  ) {
    return NextResponse.json(
      { message: "Provide a valid account and approval decision." },
      { status: 400 }
    );
  }

  const accountStatus = decision === "approve" ? "ACTIVE" : "REJECTED";

  try {
    const reviewedAccount = await prisma.$transaction(async (transaction) => {
      const update = await transaction.user.updateMany({
        where: {
          id: userId,
          role: "OPERATIONS",
          accountStatus: "PENDING",
        },
        data: { accountStatus },
      });

      if (update.count === 0) return null;

      const account = await transaction.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, accountStatus: true },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action:
            decision === "approve"
              ? "OPERATIONS_MANAGER_APPROVED"
              : "OPERATIONS_MANAGER_REJECTED",
          entityType: "User",
          entityId: String(userId),
          details: JSON.stringify({ accountStatus }),
        },
      });

      return account;
    });

    if (!reviewedAccount) {
      return NextResponse.json(
        { message: "This pending Operations Manager account was not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        account: reviewedAccount,
        message:
          decision === "approve"
            ? "Operations Manager account approved."
            : "Operations Manager account rejected.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Review Operations Manager registration error:", error);
    return NextResponse.json(
      { message: "Unable to update the Operations Manager account." },
      { status: 500 }
    );
  }
}
