
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getSystemSettings } from "@/lib/system-settings";

const RENTAL_TYPES = ["Self Drive", "With Driver"];
const RENTAL_MODES = ["Daily", "Weekly", "Monthly"];

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "You must be logged in to create a booking." },
        { status: 401 }
      );
    }

    const settings = await getSystemSettings();
    if (!settings.bookingsEnabled) {
      return NextResponse.json(
        { message: "Bookings are temporarily unavailable." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      vehicleId,
      rentalType,
      rentalMode,
      pickupDate,
      returnDate,
      pickupTime,
      pickupLocation,
      dropoffLocation,
      specialRequest,
    } = body;

    const parsedVehicleId = Number(vehicleId);

    if (
      !Number.isInteger(parsedVehicleId) ||
      parsedVehicleId <= 0 ||
      !RENTAL_TYPES.includes(rentalType) ||
      !RENTAL_MODES.includes(rentalMode) ||
      typeof pickupDate !== "string" ||
      typeof returnDate !== "string" ||
      typeof pickupTime !== "string" ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(pickupTime) ||
      typeof pickupLocation !== "string" ||
      !pickupLocation.trim() ||
      typeof dropoffLocation !== "string" ||
      !dropoffLocation.trim()
    ) {
      return NextResponse.json(
        { message: "Please provide valid booking details." },
        { status: 400 }
      );
    }

    // Parse dates as calendar dates in UTC.
    const parseDate = (value: string): Date | null => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

      const date = new Date(`${value}T00:00:00.000Z`);

      return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
        ? date
        : null;
    };

    const pickup = parseDate(pickupDate);
    const returned = parseDate(returnDate);

    if (
      !pickup ||
      !returned ||
      returned.getTime() <= pickup.getTime()
    ) {
      return NextResponse.json(
        { message: "Return date must be after the pickup date." },
        { status: 400 }
      );
    }

    const numberOfDays = Math.ceil(
      (returned.getTime() - pickup.getTime()) /
        (24 * 60 * 60 * 1000)
    );

    const vehicle = await prisma.vehicle.findUnique({
      where: { id: parsedVehicleId },
    });

    if (!vehicle) {
      return NextResponse.json(
        { message: "Vehicle not found." },
        { status: 404 }
      );
    }

    if (vehicle.status.toLowerCase() !== "available") {
      return NextResponse.json(
        { message: "This vehicle is currently unavailable." },
        { status: 400 }
      );
    }

    
const overlappingBooking = await prisma.booking.findFirst({
  where: {
    vehicleId: parsedVehicleId,
    status: {
      in: ["Pending", "Confirmed", "Driver Assigned", "In Progress", "Driver Completed"],
    },
    pickupDate: {
      lt: returned,
    },
    returnDate: {
      gt: pickup,
    },
  },
});

if (overlappingBooking) {
  return NextResponse.json(
    {
      message:
        "This vehicle is already booked for some or all of the selected dates. Please choose different dates.",
    },
    { status: 409 }
  );
}


    const dailyPrice =
      rentalType === "Self Drive"
        ? vehicle.selfDrivePrice
        : vehicle.withDriverPrice;

    if (
      !Number.isFinite(dailyPrice) ||
      dailyPrice <= 0 ||
      !Number.isFinite(vehicle.depositAmount) ||
      vehicle.depositAmount < 0
    ) {
      return NextResponse.json(
        {
          message:
            "This vehicle's rental price or deposit is not configured correctly.",
        },
        { status: 400 }
      );
    }

    // Both prices are treated as daily rates for now.
    const baseAmount = dailyPrice * numberOfDays;
    const deposit = vehicle.depositAmount;
    const totalAmount = baseAmount + deposit;

    const booking = await prisma.$transaction(async (transaction) => {
      const createdBooking = await transaction.booking.create({
        data: {
          userId: session.userId,
          vehicleId: parsedVehicleId,
          rentalType,
          rentalMode,
          pickupDate: pickup,
          returnDate: returned,
          pickupTime,
          pickupLocation: pickupLocation.trim(),
          dropoffLocation: dropoffLocation.trim(),
          specialRequest:
            typeof specialRequest === "string" && specialRequest.trim()
              ? specialRequest.trim()
              : null,
          numberOfDays,
          baseAmount,
          deposit,
          totalAmount,
          status: "Pending",
        },
      });

      await transaction.auditLog.create({
        data: {
          actorUserId: session.userId,
          action: "BOOKING_CREATED",
          entityType: "Booking",
          entityId: String(createdBooking.id),
          details: JSON.stringify({ status: "Pending", totalAmount }),
        },
      });

      return createdBooking;
    });

    return NextResponse.json(
      {
        message: "Booking created successfully.",
        booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create booking error:", error);

    return NextResponse.json(
      { message: "Something went wrong while creating the booking." },
      { status: 500 }
    );
  }
}
