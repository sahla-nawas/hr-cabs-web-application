import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please log in first." }, { status: 401 });
  }

  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ message: "Access denied." }, { status: 403 });
  }

  let body: { name?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (
    typeof body.name !== "string" ||
    body.name.trim().length < 2 ||
    body.name.trim().length > 100 ||
    typeof body.email !== "string" ||
    body.email.trim().length > 191 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
  ) {
    return NextResponse.json(
      { message: "Enter a valid name and email address." },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
      },
      select: { id: true, name: true, email: true },
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "That email address is already associated with another account." },
        { status: 409 }
      );
    }

    console.error("Update customer profile error:", error);
    return NextResponse.json(
      { message: "Unable to update your profile." },
      { status: 500 }
    );
  }
}
