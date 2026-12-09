import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please sign in first." }, { status: 401 });
  }

  if (session.role !== "DRIVER") {
    return NextResponse.json({ message: "Driver access only." }, { status: 403 });
  }

  try {
    const bookings = await prisma.booking.findMany({
      where: { driverId: session.userId },
      select: {
        id: true,
        pickupLocation: true,
        dropoffLocation: true,
        pickupDate: true,
        returnDate: true,
        pickupTime: true,
        rentalType: true,
        rentalMode: true,
        status: true,
        totalAmount: true,
        numberOfDays: true,
        specialRequest: true,
        user: {
          select: { name: true, email: true, phone: true },
        },
        vehicle: {
          select: { name: true, type: true, year: true, colour: true },
        },
      },
      orderBy: [{ pickupDate: "asc" }, { pickupTime: "asc" }],
    });

    const history = bookings.length
      ? await prisma.auditLog.findMany({
          where: {
            entityType: "Booking",
            entityId: { in: bookings.map((booking) => String(booking.id)) },
          },
          select: {
            id: true,
            entityId: true,
            action: true,
            createdAt: true,
            actor: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
        })
      : [];
    const historyByBooking = new Map<string, typeof history>();

    for (const entry of history) {
      const entries = historyByBooking.get(entry.entityId ?? "") ?? [];
      entries.push(entry);
      historyByBooking.set(entry.entityId ?? "", entries);
    }

    return NextResponse.json({
      bookings: bookings.map((booking) => ({
        ...booking,
        history: historyByBooking.get(String(booking.id)) ?? [],
      })),
    });
  } catch (error) {
    console.error("Get driver bookings error:", error);
    return NextResponse.json(
      { message: "Unable to load driver bookings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please sign in first." }, { status: 401 });
  }

  if (session.role !== "DRIVER") {
    return NextResponse.json({ message: "Driver access only." }, { status: 403 });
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

  const { bookingId: rawBookingId, action: rawAction } = body as Record<
    string,
    unknown
  >;
  const bookingId = Number(rawBookingId);
  const action = typeof rawAction === "string" ? rawAction.toUpperCase() : "";

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647
  ) {
    return NextResponse.json({ message: "Invalid booking ID." }, { status: 400 });
  }

  const transitions: Record<
    string,
    {
      from: string[];
      to: string;
      logAction: string;
      message: string;
    }
  > = {
    ACCEPT: {
      from: ["Driver Assigned"],
      to: "Confirmed",
      logAction: "DRIVER_ACCEPTED_TRIP",
      message: "Trip accepted.",
    },
    REJECT: {
      from: ["Driver Assigned"],
      to: "Confirmed",
      logAction: "DRIVER_REJECTED_TRIP",
      message: "Assignment rejected and returned to Operations for reassignment.",
    },
    START: {
      from: ["Confirmed"],
      to: "In Progress",
      logAction: "DRIVER_STARTED_TRIP",
      message: "Trip started.",
    },
    COMPLETE: {
      from: ["In Progress"],
      to: "Driver Completed",
      logAction: "DRIVER_REPORTED_TRIP_COMPLETED",
      message: "Trip completion sent to Operations for review.",
    },
  } as const;

  const transition = transitions[action];
  if (!transition) {
    return NextResponse.json({ message: "Invalid trip action." }, { status: 400 });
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
        select: { id: true, status: true },
      });

      if (!booking) return { status: "not-found" as const };
      if (!transition.from.includes(booking.status)) {
        return { status: "invalid-transition" as const, current: booking.status };
      }

      const update = await transaction.booking.updateMany({
        where: {
          id: bookingId,
          driverId: session.userId,
          status: { in: [...transition.from] },
        },
        data: {
          status: transition.to,
          ...(action === "REJECT" ? { driverId: null } : {}),
        },
      });

      if (update.count !== 1) {
        return { status: "invalid-transition" as const, current: booking.status };
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: session.userId,
          action: transition.logAction,
          entityType: "Booking",
          entityId: String(bookingId),
          details: JSON.stringify({
            previousStatus: booking.status,
            status: transition.to,
            ...(action === "REJECT" ? { driverId: null } : {}),
          }),
        },
      });

      if (action === "COMPLETE") {
        await transaction.bookingLocation.deleteMany({ where: { bookingId } });
      }

      const updatedBooking = await transaction.booking.findUnique({
        where: { id: bookingId },
        select: {
          id: true,
          status: true,
          driverId: true,
        },
      });

      return { status: "updated" as const, booking: updatedBooking };
    });

    if (result.status === "not-found") {
      return NextResponse.json(
        { message: "Assigned trip not found." },
        { status: 404 }
      );
    }

    if (result.status === "invalid-transition") {
      return NextResponse.json(
        { message: `This trip cannot be updated from ${result.current}. Refresh and try again.` },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: transition.message, booking: result.booking },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update driver booking error:", error);
    return NextResponse.json(
      { message: "Unable to update this trip." },
      { status: 500 }
    );
  }
}
