import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CancelBookingButton from "@/app/components/CancelBookingButton";
import { canCustomerCancelBooking } from "@/lib/booking/cancellation";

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
      demoPayment: { select: { status: true } },
      assignedDriver: { select: { name: true } },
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
            {bookings.map((booking) => {
              const statusLabel =
                booking.status === "Confirmed"
                  ? "Accepted"
                  : booking.status === "Driver Completed"
                    ? "Driver completed · awaiting Operations"
                  : booking.status === "Pending" &&
                      booking.demoPayment?.status === "PENDING"
                    ? "Payment under review"
                    : booking.status;
              const canCancel = canCustomerCancelBooking(
                booking.status,
                booking.pickupDate,
                booking.pickupTime,
              );
              const isActiveStatus = [
                "Confirmed",
                "Driver Assigned",
                "In Progress",
                "Driver Completed",
                "Completed",
              ].includes(booking.status);

              return (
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

                    <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                      isActiveStatus
                        ? "bg-green-100 text-green-800"
                        : ["Rejected", "Cancelled"].includes(booking.status)
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {statusLabel}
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
                    {booking.assignedDriver && (
                      <div>
                        <p className="text-sm text-gray-500">Assigned driver</p>
                        <p className="font-medium">
                          {booking.assignedDriver.name}
                        </p>
                      </div>
                    )}
                  </div>

                  {booking.status === "Pending" && !booking.demoPayment && (
                    <Link
                      href={`/customer/payment/${booking.id}`}
                      className="mt-5 inline-flex rounded-lg bg-[#172522] px-5 py-3 text-sm font-semibold text-white hover:bg-[#263b36]"
                    >
                      Continue to payment
                    </Link>
                  )}
                  {booking.status === "Pending" &&
                    booking.demoPayment?.status === "PENDING" && (
                      <p className="mt-5 text-sm text-gray-600">
                        Your demo payment is being reviewed by Operations.
                      </p>
                    )}
                  {booking.status === "Rejected" && (
                    <p className="mt-5 text-sm font-medium text-red-700">
                      Operations could not accept this booking request.
                    </p>
                  )}
                  {booking.status === "Cancelled" && (
                    <p className="mt-5 text-sm font-medium text-gray-600">
                      This booking was cancelled. Demo payments are not refunded by this app.
                    </p>
                  )}
                  {canCancel && <CancelBookingButton bookingId={booking.id} />}
                  {booking.rentalType === "With Driver" &&
                    !["Rejected", "Cancelled"].includes(booking.status) && (
                      <Link
                        href="/customer/tracking"
                        className="mt-5 inline-flex rounded-lg border border-[#172522] px-5 py-3 text-sm font-semibold text-[#172522] transition hover:bg-[#172522] hover:text-white"
                      >
                        Track this ride
                      </Link>
                    )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}