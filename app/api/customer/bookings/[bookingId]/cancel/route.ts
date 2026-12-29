import { NextResponse } from "next/server";
import { canCustomerCancelBooking } from "@/lib/booking/cancellation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const CANCELLATION_UNAVAILABLE =
  "This booking can no longer be cancelled. Cancellations are only available before pickup.";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { message: "Please sign in first." },
      { status: 401 },
    );
  }

  if (session.role !== "CUSTOMER") {
    return NextResponse.json(
      { message: "Customer access only." },
      { status: 403 },
    );
  }

  const { bookingId: rawBookingId } = await params;
  const bookingId = Number(rawBookingId);
  if (
    !/^[1-9]\d*$/.test(rawBookingId) ||
    !Number.isSafeInteger(bookingId) ||
    bookingId > 2147483647
  ) {
    return NextResponse.json({ message: "Invalid booking ID." }, { status: 400 });
  }

  try {
    const outcome = await prisma.$transaction(async (transaction) => {
      const lockedBookings = await transaction.$queryRaw<Array<{ id: number }>>`
        SELECT id FROM Booking
        WHERE id = ${bookingId} AND userId = ${session.userId}
        FOR UPDATE
      `;

      if (lockedBookings.length !== 1) {
        return "unavailable";
      }

      const booking = await transaction.booking.findFirst({
        where: { id: bookingId, userId: session.userId },
        select: {
          status: true,
          pickupDate: true,
          pickupTime: true,
          driverId: true,
          demoPayment: { select: { status: true } },
        },
      });

      if (!booking) {
        return "unavailable";
      }

      if (
        !canCustomerCancelBooking(
          booking.status,
          booking.pickupDate,
          booking.pickupTime,
        )
      ) {
        return "unavailable";
      }

      const bookingUpdate = await transaction.booking.updateMany({
        where: {
          id: bookingId,
          userId: session.userId,
          status: booking.status,
        },
        data: { status: "Cancelled", driverId: null },
      });

      if (bookingUpdate.count !== 1) {
        throw new Error("Booking changed while it was being cancelled.");
      }

      if (booking.demoPayment) {
        const paymentUpdate = await transaction.bookingDemoPayment.updateMany({
          where: {
            bookingId,
            status: booking.demoPayment.status,
          },
          data: { status: "CANCELLED" },
        });

        if (paymentUpdate.count !== 1) {
          throw new Error("Demo payment changed while its booking was being cancelled.");
        }
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: session.userId,
          action: "BOOKING_CANCELLED",
          entityType: "Booking",
          entityId: String(bookingId),
          details: JSON.stringify({
            previousStatus: booking.status,
            status: "Cancelled",
            previousDriverId: booking.driverId,
            previousDemoPaymentStatus: booking.demoPayment?.status ?? null,
            demoPaymentStatus: booking.demoPayment ? "CANCELLED" : null,
          }),
        },
      });

      return "cancelled";
    });

    if (outcome !== "cancelled") {
      return NextResponse.json(
        { message: CANCELLATION_UNAVAILABLE },
        { status: 409 },
      );
    }

    return NextResponse.json({ message: "Booking cancelled successfully." });
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json(
      { message: "Unable to cancel this booking right now." },
      { status: 500 },
    );
  }
}
