"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function recordDemoPayment(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "CUSTOMER") {
    redirect("/");
  }

  const rawBookingId = formData.get("bookingId");
  const bookingId = typeof rawBookingId === "string" ? Number(rawBookingId) : NaN;

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647
  ) {
    redirect("/customer/bookings");
  }

  if (process.env.NODE_ENV === "production") {
    redirect(`/customer/payment/${bookingId}?payment=disabled`);
  }

  const outcome = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT id FROM Booking
      WHERE id = ${bookingId} AND userId = ${session.userId}
      FOR UPDATE
    `;

    const booking = await transaction.booking.findFirst({
      where: { id: bookingId, userId: session.userId },
      select: {
        status: true,
        totalAmount: true,
      },
    });

    if (!booking || booking.status !== "Pending") {
      return "unavailable";
    }

    const existingPayment = await transaction.bookingDemoPayment.findUnique({
      where: { bookingId },
      select: { status: true },
    });

    if (existingPayment) {
      return existingPayment.status === "PENDING" ? "submitted" : "unavailable";
    }

    if (!Number.isFinite(booking.totalAmount) || booking.totalAmount <= 0) {
      return "unavailable";
    }

    await transaction.bookingDemoPayment.create({
      data: {
        bookingId,
        amount: booking.totalAmount,
        currency: "LKR",
        status: "PENDING",
      },
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "DEMO_PAYMENT_SUBMITTED",
        entityType: "Booking",
        entityId: String(bookingId),
        details: JSON.stringify({
          status: "PENDING",
          amount: booking.totalAmount,
          currency: "LKR",
        }),
      },
    });

    return "submitted";
  });

  if (outcome !== "submitted") {
    redirect(`/customer/payment/${bookingId}?payment=unavailable`);
  }

  revalidatePath("/customer/bookings");
  revalidatePath("/operations");
  revalidatePath(`/customer/payment/${bookingId}`);
  redirect(`/customer/payment/${bookingId}`);
}

export async function acceptBookingRequest(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const rawBookingId = formData.get("bookingId");
  const bookingId = typeof rawBookingId === "string" ? Number(rawBookingId) : NaN;

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647
  ) {
    redirect("/operations?booking=invalid");
  }

  const confirmed = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT id FROM Booking WHERE id = ${bookingId} FOR UPDATE
    `;

    const payment = await transaction.bookingDemoPayment.findUnique({
      where: { bookingId },
      select: {
        amount: true,
        currency: true,
        status: true,
        booking: { select: { status: true } },
      },
    });

    if (
      !payment ||
      payment.status !== "PENDING" ||
      payment.booking.status !== "Pending" ||
      payment.currency !== "LKR" ||
      !Number.isFinite(payment.amount.toNumber()) ||
      payment.amount.lessThanOrEqualTo(0)
    ) {
      return false;
    }

    const bookingUpdate = await transaction.booking.updateMany({
      where: { id: bookingId, status: "Pending" },
      data: { status: "Confirmed" },
    });

    if (bookingUpdate.count !== 1) {
      return false;
    }

    const paymentUpdate = await transaction.bookingDemoPayment.updateMany({
      where: { bookingId, status: "PENDING" },
      data: {
        status: "CONFIRMED",
        confirmedAt: new Date(),
        confirmedById: session.userId,
      },
    });

    if (paymentUpdate.count !== 1) {
      throw new Error("Payment changed while it was being confirmed.");
    }

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "BOOKING_ACCEPTED",
        entityType: "Booking",
        entityId: String(bookingId),
        details: JSON.stringify({ previousStatus: "Pending", status: "Confirmed" }),
      },
    });

    return true;
  });

  if (!confirmed) {
    redirect("/operations?booking=unavailable");
  }

  revalidatePath("/operations");
  revalidatePath("/customer/bookings");
  revalidatePath(`/customer/payment/${bookingId}`);
  redirect("/operations?booking=accepted");
}

export async function rejectBookingRequest(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const rawBookingId = formData.get("bookingId");
  const bookingId = typeof rawBookingId === "string" ? Number(rawBookingId) : NaN;

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647
  ) {
    redirect("/operations?booking=invalid");
  }

  const rejected = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT id FROM Booking WHERE id = ${bookingId} FOR UPDATE
    `;

    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      select: { status: true },
    });

    const payment = await transaction.bookingDemoPayment.findUnique({
      where: { bookingId },
      select: { status: true },
    });

    if (
      !booking ||
      booking.status !== "Pending" ||
      payment?.status !== "PENDING"
    ) {
      return false;
    }

    const bookingUpdate = await transaction.booking.updateMany({
      where: { id: bookingId, status: "Pending" },
      data: { status: "Rejected" },
    });

    const paymentUpdate = await transaction.bookingDemoPayment.updateMany({
      where: { bookingId, status: "PENDING" },
      data: { status: "REJECTED" },
    });

    if (bookingUpdate.count !== 1 || paymentUpdate.count !== 1) {
      throw new Error("Booking request changed while it was being rejected.");
    }

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "BOOKING_REJECTED",
        entityType: "Booking",
        entityId: String(bookingId),
        details: JSON.stringify({ previousStatus: "Pending", status: "Rejected" }),
      },
    });

    return true;
  });

  if (!rejected) {
    redirect("/operations?booking=unavailable");
  }

  revalidatePath("/operations");
  revalidatePath("/customer/bookings");
  revalidatePath(`/customer/payment/${bookingId}`);
  redirect("/operations?booking=rejected");
}

export async function assignBookingDriver(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/operations/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const returnPath =
    formData.get("returnTo") === "drivers"
      ? "/operations/drivers"
      : "/operations";
  const rawBookingId = formData.get("bookingId");
  const rawDriverId = formData.get("driverId");
  const bookingId = typeof rawBookingId === "string" ? Number(rawBookingId) : NaN;
  const driverId = typeof rawDriverId === "string" ? Number(rawDriverId) : NaN;

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647 ||
    !Number.isSafeInteger(driverId) ||
    driverId < 1 ||
    driverId > 2147483647
  ) {
    redirect(`${returnPath}?booking=invalid`);
  }

  const assignment = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT id FROM Booking WHERE id = ${bookingId} FOR UPDATE
    `;

    const booking = await transaction.booking.findFirst({
      where: { id: bookingId, status: { in: ["Confirmed", "Driver Assigned"] } },
      select: {
        pickupDate: true,
        returnDate: true,
        rentalType: true,
        driverId: true,
        status: true,
      },
    });

    if (!booking || !booking.rentalType.toLowerCase().includes("with driver")) {
      return "unavailable";
    }

    await transaction.$queryRaw`
      SELECT id FROM User
      WHERE id = ${driverId} AND role = 'DRIVER' AND accountStatus = 'ACTIVE'
      FOR UPDATE
    `;

    const driver = await transaction.user.findFirst({
      where: { id: driverId, role: "DRIVER", accountStatus: "ACTIVE" },
      select: { id: true },
    });

    if (!driver) {
      return "unavailable";
    }

    const conflictingBookings = await transaction.$queryRaw<Array<{ id: number }>>`
      SELECT id FROM Booking
      WHERE driverId = ${driverId}
        AND status IN ('Confirmed', 'Driver Assigned', 'In Progress', 'Driver Completed')
        AND id <> ${bookingId}
        AND pickupDate < ${booking.returnDate}
        AND returnDate > ${booking.pickupDate}
      LIMIT 1
      FOR UPDATE
    `;

    if (conflictingBookings.length > 0) {
      return "conflict";
    }

    await transaction.booking.update({
      where: { id: bookingId },
      data: { driverId, status: "Driver Assigned" },
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "BOOKING_DRIVER_ASSIGNED",
        entityType: "Booking",
        entityId: String(bookingId),
        details: JSON.stringify({
          previousStatus: booking.status,
          status: "Driver Assigned",
          previousDriverId: booking.driverId,
          driverId,
        }),
      },
    });

    return "assigned";
  });

  if (assignment !== "assigned") {
    redirect(
      `${returnPath}?booking=${
        assignment === "conflict" ? "driver-conflict" : "unavailable"
      }`
    );
  }

  revalidatePath("/operations");
  revalidatePath("/operations/drivers");
  revalidatePath("/customer/bookings");
  redirect(`${returnPath}?booking=driver-assigned`);
}

export async function updateBookingStatus(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const rawBookingId = formData.get("bookingId");
  const rawStatus = formData.get("status");
  const bookingId = typeof rawBookingId === "string" ? Number(rawBookingId) : NaN;

  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId < 1 ||
    bookingId > 2147483647 ||
    (rawStatus !== "In Progress" && rawStatus !== "Completed")
  ) {
    redirect("/operations?booking=invalid");
  }

  const updated = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`
      SELECT id FROM Booking WHERE id = ${bookingId} FOR UPDATE
    `;

    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      select: { status: true, rentalType: true, driverId: true },
    });

    if (!booking) {
      return false;
    }

    const canStart =
      rawStatus === "In Progress" &&
      ["Confirmed", "Driver Assigned"].includes(booking.status) &&
      (!booking.rentalType.toLowerCase().includes("with driver") ||
        booking.driverId !== null);
    const canComplete =
      rawStatus === "Completed" &&
      ["In Progress", "Driver Completed"].includes(booking.status);

    if (!canStart && !canComplete) {
      return false;
    }

    const result = await transaction.booking.updateMany({
      where: { id: bookingId, status: booking.status },
      data: { status: rawStatus },
    });

    if (result.count !== 1) {
      throw new Error("Booking changed while its status was being updated.");
    }

    if (rawStatus === "Completed") {
      await transaction.bookingLocation.deleteMany({ where: { bookingId } });
    }

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "BOOKING_STATUS_UPDATED",
        entityType: "Booking",
        entityId: String(bookingId),
        details: JSON.stringify({
          previousStatus: booking.status,
          status: rawStatus,
        }),
      },
    });

    return true;
  });

  if (!updated) {
    redirect("/operations?booking=status-unavailable");
  }

  revalidatePath("/operations");
  revalidatePath("/customer/bookings");
  revalidatePath(`/customer/payment/${bookingId}`);
  redirect("/operations?booking=status-updated");
}
