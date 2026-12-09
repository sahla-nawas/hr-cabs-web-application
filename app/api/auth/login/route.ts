import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { email, password, portal } = body;

    // Check required fields
    if (!email || !password) {
      return NextResponse.json(
        {
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    if (
      ![
        "CUSTOMER",
        "ADMIN",
        "CUSTOMER_SUPPORT",
        "OPERATIONS",
        "DRIVER",
      ].includes(portal)
    ) {
      return NextResponse.json(
        {
          message: "A valid login portal is required.",
        },
        { status: 400 }
      );
    }

    // Clean email
    const cleanEmail = email.toLowerCase().trim();

    // Find user
    const user = await prisma.user.findUnique({
      where: {
        email: cleanEmail,
      },
    });

    // User not found
    if (!user) {
      return NextResponse.json(
        {
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    // Check password
    const passwordIsValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordIsValid) {
      return NextResponse.json(
        {
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    if (user.accountStatus !== "ACTIVE") {
      return NextResponse.json(
        {
          message:
            user.accountStatus === "PENDING"
              ? "Your account is waiting for Admin approval."
              : user.accountStatus === "REJECTED"
                ? "Your registration was rejected. Please contact the Admin."
              : "Your account is currently inactive.",
        },
        { status: 403 }
      );
    }

    if (
      typeof portal === "string" &&
      (
        (portal === "CUSTOMER" && user.role !== "CUSTOMER") ||
        (portal === "ADMIN" && user.role !== "ADMIN") ||
        (portal === "CUSTOMER_SUPPORT" && user.role !== "CUSTOMER_SUPPORT") ||
        (portal === "OPERATIONS" && user.role !== "OPERATIONS") ||
        (portal === "DRIVER" && user.role !== "DRIVER")
      )
    ) {
      return NextResponse.json(
        {
          message:
            portal === "CUSTOMER"
              ? "This login is for customers only."
              : portal === "ADMIN"
                ? "This login is for administrators only."
                : portal === "CUSTOMER_SUPPORT"
                  ? "This login is for Customer Support Officers only."
                  : portal === "OPERATIONS"
                    ? "This login is for Operations Managers only."
                    : "This login is for Drivers only.",
        },
        { status: 403 }
      );
    }

    await createSession({
      id: user.id,
      email: user.email,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });

    // Login successful
    return NextResponse.json(
      {
        message: "Login successful.",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        message: "Something went wrong during login.",
      },
      { status: 500 }
    );
  }
}