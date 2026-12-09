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

  const {
    fullName,
    email,
    password,
    phone,
    requestedRole: rawRole,
  } = body as Record<string, unknown>;
  const role = rawRole === undefined ? "CUSTOMER" : rawRole;

  if (role !== "CUSTOMER" && role !== "DRIVER") {
    return NextResponse.json(
      {
        message:
          "Public registration is only available for Customers and Drivers.",
      },
      { status: 403 }
    );
  }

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
    Buffer.byteLength(password, "utf8") > 72 ||
    (phone !== undefined &&
      phone !== null &&
      (typeof phone !== "string" || phone.trim().length > 32))
  ) {
    return NextResponse.json(
      {
        message:
          "Enter a valid name, email, password (8-72 bytes), and phone number.",
      },
      { status: 400 }
    );
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone =
    typeof phone === "string" && phone.trim() ? phone.trim() : null;

  try {
    const user = await prisma.$transaction(async (transaction) => {
      const existingUser = await transaction.user.findUnique({
        where: { email: cleanEmail },
        select: { id: true },
      });

      if (existingUser) return null;

      const createdUser = await transaction.user.create({
        data: {
          name: fullName.trim(),
          email: cleanEmail,
          password: await bcrypt.hash(password, 12),
          phone: cleanPhone,
          role,
          accountStatus: role === "DRIVER" ? "PENDING" : "ACTIVE",
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          accountStatus: true,
        },
      });

      if (role === "DRIVER") {
        await transaction.auditLog.create({
          data: {
            actorUserId: createdUser.id,
            action: "DRIVER_REGISTRATION_SUBMITTED",
            entityType: "User",
            entityId: String(createdUser.id),
            details: JSON.stringify({
              email: createdUser.email,
              role: createdUser.role,
              accountStatus: createdUser.accountStatus,
            }),
          },
        });
      }

      return createdUser;
    });

    if (!user) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        message:
          role === "DRIVER"
            ? "Driver registration submitted. An Admin must approve your account before you can sign in."
            : "Registration successful.",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Something went wrong during registration." },
      { status: 500 }
    );
  }
}
