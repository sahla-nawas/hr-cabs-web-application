import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const vehicleId = Number(id);

    if (!Number.isInteger(vehicleId)) {
      return NextResponse.json(
        {
          message: "Invalid vehicle ID.",
        },
        { status: 400 }
      );
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: {
        id: vehicleId,
      },
    });

    if (!vehicle) {
      return NextResponse.json(
        {
          message: "Vehicle not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        vehicle,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get vehicle error:", error);

    return NextResponse.json(
      {
        message: "Something went wrong while loading the vehicle.",
      },
      { status: 500 }
    );
  }
}
