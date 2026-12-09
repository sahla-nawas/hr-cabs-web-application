import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    const since = new Date();
    since.setDate(since.getDate() - 30);

    const [
      userCount,
      vehicleCount,
      availableVehicleCount,
      ticketCount,
      bookingCount,
      recentBookings,
      bookingsByStatus,
      ticketsByStatus,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: "Available" } }),
      prisma.supportTicket.count(),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { createdAt: { gte: since } },
        _count: { _all: true },
        _sum: { totalAmount: true },
      }),
      prisma.booking.groupBy({
        by: ["status"],
        _count: { _all: true },
        orderBy: { status: "asc" },
      }),
      prisma.supportTicket.groupBy({
        by: ["status"],
        _count: { _all: true },
        orderBy: { status: "asc" },
      }),
    ]);

    return NextResponse.json(
      {
        users: userCount,
        vehicles: vehicleCount,
        availableVehicles: availableVehicleCount,
        supportTickets: ticketCount,
        bookings: bookingCount,
        recentBookings: recentBookings._count._all,
        recentBookingValue: recentBookings._sum.totalAmount ?? 0,
        bookingsByStatus: bookingsByStatus.map(({ status, _count }) => ({
          status,
          count: _count._all,
        })),
        ticketsByStatus: ticketsByStatus.map(({ status, _count }) => ({
          status,
          count: _count._all,
        })),
        periodDays: 30,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get admin reports error:", error);
    return NextResponse.json({ message: "Unable to retrieve reports." }, { status: 500 });
  }
}
