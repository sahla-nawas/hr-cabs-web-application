import { NextResponse } from "next/server";
import { calculateGoogleRoute } from "@/lib/maps/google-routes";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function distanceMeters(
  firstLatitude: number,
  firstLongitude: number,
  secondLatitude: number,
  secondLongitude: number,
) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = toRadians(secondLatitude - firstLatitude);
  const longitudeDifference = toRadians(secondLongitude - firstLongitude);
  const firstLatitudeRadians = toRadians(firstLatitude);
  const secondLatitudeRadians = toRadians(secondLatitude);
  const haversine = Math.min(1,
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitudeRadians) *
      Math.cos(secondLatitudeRadians) *
      Math.sin(longitudeDifference / 2) ** 2);

  return 6371000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ bookingId: string }> },
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Please sign in first." }, { status: 401 });
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json({ message: "Customer access only." }, { status: 403 });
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

  try {
    const booking = await prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId: session.userId,
        rentalType: "With Driver",
      },
      select: {
        status: true,
        dropoffLocation: true,
        location: {
          select: {
            latitude: true,
            longitude: true,
            accuracy: true,
            updatedAt: true,
            etaSeconds: true,
            etaDistanceMeters: true,
            etaPolyline: true,
            etaUpdatedAt: true,
            etaOriginLatitude: true,
            etaOriginLongitude: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ message: "Ride not found." }, { status: 404 });
    }

    if (booking.status !== "In Progress") {
      return NextResponse.json(
        {
          isTracking: false,
          location: null,
          route: null,
          message:
            booking.status === "Completed"
              ? "Location sharing ended when the ride completed."
              : "Live location sharing begins when the driver starts the trip.",
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const location = booking.location;
    if (!location) {
      return NextResponse.json(
        {
          isTracking: true,
          location: null,
          route: null,
          message: "Waiting for the driver to share GPS location.",
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const now = new Date();
    const locationIsStale = now.getTime() - location.updatedAt.getTime() > 90000;
    let route =
      location.etaSeconds !== null &&
      location.etaDistanceMeters !== null &&
      location.etaPolyline &&
      location.etaUpdatedAt
        ? {
            etaSeconds: location.etaSeconds,
            distanceMeters: location.etaDistanceMeters,
            encodedPolyline: location.etaPolyline,
            calculatedAt: location.etaUpdatedAt,
          }
        : null;
    let message: string | null = null;

    const movedMeters =
      location.etaOriginLatitude === null ||
      location.etaOriginLongitude === null
        ? Number.POSITIVE_INFINITY
        : distanceMeters(
            location.etaOriginLatitude,
            location.etaOriginLongitude,
            location.latitude,
            location.longitude,
          );
    const routeIsStale =
      !location.etaUpdatedAt ||
      now.getTime() - location.etaUpdatedAt.getTime() > 60000 ||
      movedMeters > 150;

    if (locationIsStale) {
      route = null;
      message = "Driver location is stale; waiting for a fresh GPS update.";
    } else if (routeIsStale && !process.env.GOOGLE_MAPS_ROUTES_API_KEY) {
      route = null;
      message = "ETA service is not configured on the server.";
    } else if (routeIsStale) {
      try {
        const estimate = await calculateGoogleRoute(
          { latitude: location.latitude, longitude: location.longitude },
          booking.dropoffLocation,
        );
        if (estimate) {
          const calculatedAt = new Date();
          await prisma.bookingLocation.updateMany({
            where: { bookingId },
            data: {
              etaSeconds: estimate.etaSeconds,
              etaDistanceMeters: estimate.distanceMeters,
              etaPolyline: estimate.encodedPolyline,
              etaUpdatedAt: calculatedAt,
              etaOriginLatitude: location.latitude,
              etaOriginLongitude: location.longitude,
            },
          });
          route = { ...estimate, calculatedAt };
          message = null;
        }
      } catch (error) {
        console.error("Google route estimate failed:", error);
        route = null;
        message = "Google Maps could not calculate an ETA right now.";
      }
    }

    return NextResponse.json(
      {
        isTracking: true,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          updatedAt: location.updatedAt,
        },
        route,
        message:
          message ??
          (route ? null : "Waiting for a route estimate from Google Maps."),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Get customer ride tracking error:", error);
    return NextResponse.json(
      { message: "Unable to load ride tracking details." },
      { status: 500 },
    );
  }
}
