import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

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

  const { token, password, confirmPassword } = body as Record<string, unknown>;
  if (
    typeof token !== "string" ||
    !/^[A-Za-z0-9_-]{43}$/.test(token) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    password !== confirmPassword
  ) {
    return NextResponse.json(
      { message: "Enter a valid reset link and matching password of at least 8 characters." },
      { status: 400 }
    );
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { userId: true, expiresAt: true },
    });
    const now = new Date();

    if (!resetToken || resetToken.expiresAt <= now) {
      return NextResponse.json(
        { message: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const reset = await prisma.$transaction(async (transaction) => {
      const consumed = await transaction.passwordResetToken.deleteMany({
        where: {
          userId: resetToken.userId,
          tokenHash,
          expiresAt: { gt: now },
        },
      });

      if (consumed.count !== 1) {
        return false;
      }

      await transaction.user.update({
        where: { id: resetToken.userId },
        data: {
          password: hashedPassword,
          sessionVersion: { increment: 1 },
        },
      });

      return true;
    });

    if (!reset) {
      return NextResponse.json(
        { message: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: "Password reset successfully." });
  } catch (error) {
    console.error("Password reset failed:", error);
    return NextResponse.json(
      { message: "Unable to reset the password right now." },
      { status: 500 }
    );
  }
}
