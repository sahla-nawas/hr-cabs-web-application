import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type LocationBody = {
  latitude?: unknown;
  longitude?: unknown;
  accuracy?: unknown;
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please sign in first." }, { status: 401 });
  }
  if (session.role !== "DRIVER") {
    return NextResponse.json({ message: "Driver access only." }, { status: 403 });
  }

  const { bookingId: rawBookingId } = await params;
  const bookingId = Number(rawBookingId);
  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647
  ) {
    return NextResponse.json({ message: "Invalid booking ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { latitude, longitude, accuracy } = body as LocationBody;
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    (accuracy !== undefined &&
      (typeof accuracy !== "number" ||
        !Number.isFinite(accuracy) ||
        accuracy < 0 ||
        accuracy > 10000))
  ) {
    return NextResponse.json(
      { message: "Invalid GPS coordinates or accuracy." },
      { status: 400 },
    );
  }

  try {
    const result = await prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`
        SELECT id FROM Booking
        WHERE id = ${bookingId} AND driverId = ${session.userId}
        FOR UPDATE
      `;

      const booking = await transaction.booking.findFirst({
        where: { id: bookingId, driverId: session.userId },
        select: { status: true },
      });

      if (!booking) return { status: "not-found" as const };
      if (booking.status !== "In Progress") {
        return { status: "inactive" as const };
      }

      const location = await transaction.bookingLocation.upsert({
        where: { bookingId },
        create: {
          bookingId,
          latitude,
          longitude,
          accuracy: typeof accuracy === "number" ? accuracy : null,
        },
        update: {
          latitude,
          longitude,
          accuracy: typeof accuracy === "number" ? accuracy : null,
        },
        select: { updatedAt: true },
      });

      return { status: "updated" as const, updatedAt: location.updatedAt };
    });

    if (result.status === "not-found") {
      return NextResponse.json(
        { message: "Assigned trip not found." },
        { status: 404 },
      );
    }
    if (result.status === "inactive") {
      return NextResponse.json(
        { message: "Location sharing is only available during an active trip." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "Location updated.", updatedAt: result.updatedAt },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Save driver location error:", error);
    return NextResponse.json(
      { message: "Unable to update your location." },
      { status: 500 },
    );
  }
}
