import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/password-reset-email";

const genericResponse = {
  message: "If an account exists for that email, a reset link will be sent.",
};

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const email = (body as Record<string, unknown>).email;
  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return NextResponse.json(
      { message: "Enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json(genericResponse);
    }

    const now = new Date();
    const existingToken = await prisma.passwordResetToken.findUnique({
      where: { userId: user.id },
      select: { createdAt: true },
    });

    if (
      existingToken &&
      now.getTime() - existingToken.createdAt.getTime() < 60_000
    ) {
      return NextResponse.json(genericResponse);
    }

    await prisma.passwordResetToken.deleteMany({
      where: { expiresAt: { lte: now } },
    });

    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await prisma.passwordResetToken.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(now.getTime() + 30 * 60_000),
      },
      update: {
        tokenHash,
        expiresAt: new Date(now.getTime() + 30 * 60_000),
        createdAt: now,
      },
    });

    try {
      await sendPasswordResetEmail(user.email, token);
    } catch (error) {
      console.error("Password reset email delivery failed:", error);
      await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, tokenHash },
      });
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error("Password reset request failed:", error);
    return NextResponse.json(
      { message: "Unable to process the password reset request right now." },
      { status: 500 }
    );
  }
}
