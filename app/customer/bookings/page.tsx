import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function MyBookingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const bookings = await prisma.booking.findMany({
    where: {
      userId: session.userId,
    },
    include: {
      vehicle: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Bookings
            </h1>
            <p className="mt-2 text-gray-600">
              View your car rental booking details and status.
            </p>
          </div>

          <Link
            href="/customer"
            className="rounded-lg bg-gray-900 px-5 py-3 text-white hover:bg-gray-700"
          >
            Browse Vehicles
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No bookings yet
            </h2>
            <p className="mt-2 text-gray-600">
              Choose a vehicle to make your first booking.
            </p>
            <Link
              href="/customer"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              Browse Vehicles
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => (
              <section
                key={booking.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {booking.vehicle.name}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Booking reference: #{booking.id}
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
                    {booking.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-gray-500">Rental type</p>
                    <p className="font-medium">{booking.rentalType}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Rental mode</p>
                    <p className="font-medium">{booking.rentalMode}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Pickup date</p>
                    <p className="font-medium">
                      {booking.pickupDate.toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Return date</p>
                    <p className="font-medium">
                      {booking.returnDate.toLocaleDateString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Pickup location</p>
                    <p className="font-medium">{booking.pickupLocation}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Drop-off location</p>
                    <p className="font-medium">{booking.dropoffLocation}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Number of days</p>
                    <p className="font-medium">{booking.numberOfDays}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Total amount</p>
                    <p className="font-semibold text-gray-900">
                      LKR {booking.totalAmount.toLocaleString("en-LK")}
                    </p>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}