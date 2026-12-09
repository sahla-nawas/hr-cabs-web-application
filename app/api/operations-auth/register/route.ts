import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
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

  const { fullName, email, password } = body as Record<string, unknown>;

  if (
    typeof fullName !== "string" ||
    !fullName.trim() ||
    fullName.trim().length > 100 ||
    typeof email !== "string" ||
    !email.trim() ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return NextResponse.json(
      { message: "Enter a valid name, email, and password (8-72 bytes)." },
      { status: 400 }
    );
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const existingUser = await transaction.user.findUnique({
        where: { email: cleanEmail },
        select: { id: true },
      });

      if (existingUser) {
        return { status: "email-exists" as const };
      }

      const user = await transaction.user.create({
        data: {
          name: fullName.trim(),
          email: cleanEmail,
          password: await bcrypt.hash(password, 12),
          role: "OPERATIONS",
          accountStatus: "PENDING",
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountStatus: true,
        },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: user.id,
          action: "OPERATIONS_MANAGER_REGISTRATION_SUBMITTED",
          entityType: "User",
          entityId: String(user.id),
          details: JSON.stringify({ email: user.email, role: user.role }),
        },
      });

      return { status: "created" as const, user };
    });

    if (result.status === "email-exists") {
      return NextResponse.json(
        { message: "This email is already registered." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          "Registration submitted. You can sign in after an Admin approves your account.",
        user: result.user,
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "This email is already registered." },
        { status: 409 }
      );
    }

    console.error("Operations Manager registration error:", error);
    return NextResponse.json(
      { message: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
