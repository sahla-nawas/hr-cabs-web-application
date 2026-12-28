
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    // 1. Check customer login
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const userId = Number(session.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { message: "Invalid user session." },
        { status: 401 }
      );
    }

    // 2. Receive form information
    const body = await request.json();

    const { subject, category, bookingId, description } = body;

    // 3. Validate required fields
    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        { message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    // 4. Check optional booking ID
    let parsedBookingId: number | null = null;

    if (bookingId !== undefined && bookingId !== null && bookingId !== "") {
      parsedBookingId = Number(bookingId);

      if (!Number.isInteger(parsedBookingId) || parsedBookingId <= 0) {
        return NextResponse.json(
          { message: "Invalid booking ID." },
          { status: 400 }
        );
      }

      const booking = await prisma.booking.findFirst({
        where: {
          id: parsedBookingId,
          userId: userId,
        },
      });

      if (!booking) {
        return NextResponse.json(
          { message: "Booking not found for this customer." },
          { status: 404 }
        );
      }
    }

    // 5. Save support ticket in MySQL
    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        subject: subject.trim(),
        category: category.trim(),
        bookingId: parsedBookingId,
        description: description.trim(),
      },
    });

    return NextResponse.json(
      {
        message: "Support ticket created successfully.",
        ticket,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Support ticket error:", error);

    return NextResponse.json(
      { message: "Something went wrong while creating your ticket." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const userId = Number(session.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return NextResponse.json(
        { message: "Invalid user session." },
        { status: 401 }
      );
    }

    const tickets = await prisma.supportTicket.findMany({
      where: {
        userId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        message: "Support tickets retrieved successfully.",
        tickets,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get support tickets error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve support tickets." },
      { status: 500 }
    );
  }
}
