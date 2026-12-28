import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import GoogleRideTracking from "./GoogleRideTracking";
import TrackingAutoRefresh from "./TrackingAutoRefresh";

const confirmedStatuses = [
  "Confirmed",
  "Driver Assigned",
  "In Progress",
  "Driver Completed",
  "Completed",
];
const startedStatuses = ["In Progress", "Driver Completed", "Completed"];

function getRideStatus(
  status: string,
  paymentStatus: string | null,
  hasDriver: boolean,
) {
  if (status === "Pending") {
    return paymentStatus === "PENDING"
      ? "Payment is under Operations review"
      : "Awaiting Operations confirmation";
  }
  if (status === "Driver Assigned") {
    return "Driver assigned - waiting for acceptance";
  }
  if (status === "Confirmed" && hasDriver) {
    return "Driver accepted - waiting for trip start";
  }
  if (status === "Confirmed") {
    return "Confirmed - waiting for driver assignment";
  }
  if (status === "In Progress") {
    return "Your ride is in progress";
  }
  if (status === "Driver Completed") {
    return "Driver reported completion - awaiting Operations review";
  }
  if (status === "Completed") {
    return "Ride completed";
  }
  return status;
}

export default async function CustomerTrackingPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      userId: session.userId,
      rentalType: "With Driver",
      status: { notIn: ["Rejected", "Cancelled"] },
    },
    select: {
      id: true,
      pickupDate: true,
      pickupTime: true,
      pickupLocation: true,
      dropoffLocation: true,
      status: true,
      vehicle: { select: { name: true, type: true } },
      demoPayment: { select: { status: true } },
      assignedDriver: { select: { name: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-800">
              Customer rides
            </p>
            <h1 className="mt-1 text-3xl font-bold">Track Your Ride</h1>
            <p className="mt-2 text-gray-600">
              Follow Operations and driver updates for your chauffeur bookings.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TrackingAutoRefresh />
            <Link
              href="/customer/bookings"
              className="text-sm font-semibold text-gray-700 underline-offset-4 hover:underline"
            >
              My bookings
            </Link>
          </div>
        </header>

        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Ride status, location, and ETA refresh automatically. GPS appears
          only while your driver shares location during an active trip. Google
          Maps provides an estimated route and arrival time when configured.
        </p>

        {bookings.length === 0 ? (
          <section className="rounded-xl border bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold">No rides to track yet</h2>
            <p className="mt-2 text-gray-600">
              Your bookings with a driver will appear here after you request one.
            </p>
            <Link
              href="/customer"
              className="mt-5 inline-flex rounded-lg bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-700"
            >
              Browse vehicles
            </Link>
          </section>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => {
              const hasDriver = Boolean(booking.assignedDriver);
              const confirmed = confirmedStatuses.includes(booking.status);
              const started = startedStatuses.includes(booking.status);
              const completed = booking.status === "Completed";
              const steps = [
                { label: "Booking confirmed", done: confirmed },
                { label: "Driver assigned", done: hasDriver },
                { label: "Trip started", done: started },
                { label: "Ride completed", done: completed },
              ];
              const statusMessage = getRideStatus(
                booking.status,
                booking.demoPayment?.status ?? null,
                hasDriver,
              );

              return (
                <article
                  key={booking.id}
                  className="overflow-hidden rounded-xl border bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b px-6 py-5">
                    <div>
                      <h2 className="text-xl font-bold">{booking.vehicle.name}</h2>
                      <p className="mt-1 text-sm text-gray-600">
                        {booking.vehicle.type} · Booking #{booking.id}
                      </p>
                    </div>
                    <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                      {statusMessage}
                    </span>
                  </div>

                  <div className="grid gap-5 p-6 md:grid-cols-2">
                    {booking.status === "In Progress" ? (
                      <GoogleRideTracking
                        bookingId={booking.id}
                        dropoffLocation={booking.dropoffLocation}
                        mapsApiKey={
                          process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""
                        }
                      />
                    ) : (
                      <section
                        aria-label="Trip route"
                        className="rounded-xl border bg-green-50 p-5"
                      >
                        <h3 className="text-lg font-bold">Trip route</h3>
                        <div className="mt-5 space-y-4">
                          <div className="flex gap-3">
                            <span className="mt-1 size-3 shrink-0 rounded-full bg-green-700 ring-4 ring-green-100" />
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Pickup
                              </p>
                              <p className="font-medium">{booking.pickupLocation}</p>
                            </div>
                          </div>
                          <div className="ml-[5px] h-5 border-l-2 border-dashed border-green-700" />
                          <div className="flex gap-3">
                            <span className="mt-1 size-3 shrink-0 rounded-sm bg-gray-800 ring-4 ring-gray-200" />
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Drop-off
                              </p>
                              <p className="font-medium">{booking.dropoffLocation}</p>
                            </div>
                          </div>
                        </div>
                        <p className="mt-5 border-t border-green-200 pt-4 text-sm text-gray-600">
                          Pickup {booking.pickupDate.toLocaleDateString()} at{" "}
                          {booking.pickupTime}
                        </p>
                        <p className="mt-3 text-sm text-gray-600">
                          Live GPS sharing and ETA start when the driver begins
                          the trip.
                        </p>
                      </section>
                    )}

                    <div className="space-y-5">
                      <section className="rounded-xl border p-5">
                        <h3 className="text-lg font-bold">Driver details</h3>
                        {booking.assignedDriver ? (
                          <div className="mt-3 space-y-2 text-gray-700">
                            <p className="font-semibold">
                              {booking.assignedDriver.name}
                            </p>
                            <p>{booking.vehicle.name}</p>
                            {booking.assignedDriver.phone ? (
                              <a
                                href={`tel:${booking.assignedDriver.phone.replace(/[^\d+]/g, "")}`}
                                className="inline-flex font-semibold text-green-800 underline-offset-4 hover:underline"
                              >
                                Call driver: {booking.assignedDriver.phone}
                              </a>
                            ) : (
                              <p className="text-sm text-gray-500">
                                Driver phone number is not available.
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="mt-3 text-gray-600">
                            Driver details will appear here after Operations
                            assigns a driver.
                          </p>
                        )}
                      </section>

                      <section className="rounded-xl border p-5">
                        <h3 className="text-lg font-bold">Ride status</h3>
                        <p className="mt-3 text-gray-700">{statusMessage}</p>
                        <p className="mt-3 text-sm text-gray-500">
                          Estimated arrival time is unavailable because live
                          vehicle location is not connected.
                        </p>
                      </section>
                    </div>
                  </div>

                  <section className="border-t px-6 py-5">
                    <h3 className="mb-5 text-lg font-bold">Ride progress</h3>
                    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {steps.map((step, index) => (
                        <li key={step.label} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
                              step.done
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {step.done ? "✓" : index + 1}
                          </span>
                          <span
                            className={
                              step.done
                                ? "pt-1 font-semibold text-green-800"
                                : "pt-1 text-gray-500"
                            }
                          >
                            {step.label}
                          </span>
                        </li>
                      ))}
                    </ol>
                    {booking.status === "Driver Completed" && (
                      <p className="mt-5 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800">
                        The driver reported the ride complete. Operations must
                        review it before the booking is marked completed.
                      </p>
                    )}
                  </section>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
