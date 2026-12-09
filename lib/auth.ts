import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error("SESSION_SECRET is not set");
}

const secretKey = new TextEncoder().encode(sessionSecret);

type SessionUser = {
  id: number;
  email: string;
  role: string;
  sessionVersion: number;
};

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({
    userId: user.id,
    email: user.email,
    role: user.role,
    sessionVersion: user.sessionVersion,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);

  const cookieStore = await cookies();

  cookieStore.set("hr_cabs_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession() {
  const cookieStore = await cookies();

  const token = cookieStore.get("hr_cabs_session")?.value;

  if (!token) {
    return null;
  }

  let payload;
  try {
    ({ payload } = await jwtVerify(token, secretKey));
  } catch {
    return null;
  }

  const userId = Number(payload.userId);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      sessionVersion: true,
    },
  });

  if (
    !user ||
    user.accountStatus !== "ACTIVE" ||
    (payload.sessionVersion ?? 0) !== user.sessionVersion
  ) {
    return null;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function clearSession() {
  const cookieStore = await cookies();

  cookieStore.set("hr_cabs_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}