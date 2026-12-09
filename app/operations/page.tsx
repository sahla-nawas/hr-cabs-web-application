import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import LogoutButton from "@/app/components/LogoutButton";
import {
  acceptBookingRequest,
  assignBookingDriver,
  rejectBookingRequest,
  updateBookingStatus,
} from "@/lib/booking/payment";

type OperationsPageProps = {
  searchParams: Promise<{ booking?: string | string[] }>;
};

const money = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
});

const bookingNotices: Record<string, string> = {
  accepted: "Booking accepted and demo payment confirmed.",
  rejected: "Booking request rejected.",
  "driver-assigned": "Driver assigned to the booking.",
  "driver-conflict": "That driver already has a booking during those dates.",
  "status-updated": "Booking status updated.",
  "status-unavailable": "This booking cannot make that status transition.",
  unavailable: "The booking or driver is no longer available for this action.",
  invalid: "The submitted booking or driver details are invalid.",
};

const errorNotices = new Set([
  "driver-conflict",
  "status-unavailable",
  "unavailable",
  "invalid",
]);

function statusStyle(status: string) {
  if (status === "Rejected") return "bg-red-100 text-red-800";
  if (["Confirmed", "Driver Assigned", "In Progress", "Driver Completed", "Completed"].includes(status)) {
    return "bg-green-100 text-green-800";
  }
  return "bg-amber-100 text-amber-900";
}

export default async function OperationsPage({
  searchParams,
}: OperationsPageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/operations/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const query = await searchParams;
  const noticeKey = typeof query.booking === "string" ? query.booking : "";

  const [bookings, drivers] = await Promise.all([
    prisma.booking.findMany({
      include: {
        user: { select: { name: true, email: true } },
        vehicle: { select: { name: true, type: true } },
        demoPayment: {
          select: { amount: true, currency: true, status: true, createdAt: true },
        },
        assignedDriver: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "DRIVER", accountStatus: "ACTIVE" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const histories = bookings.length
    ? await prisma.auditLog.findMany({
        where: {
          entityType: "Booking",
          entityId: { in: bookings.map((booking) => String(booking.id)) },
        },
        include: { actor: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const historyByBooking = new Map<string, typeof histories>();

  for (const history of histories) {
    const bookingHistory = historyByBooking.get(history.entityId ?? "") ?? [];
    bookingHistory.push(history);
    historyByBooking.set(history.entityId ?? "", bookingHistory);
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] px-4 py-10 text-[#172522]">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Operations
            </p>
            <h1 className="mt-3 text-4xl font-black">Booking management</h1>
            <p className="mt-2 text-sm text-[#64716c]">
              Review payment requests, update rental progress, and assign drivers
              for with-driver bookings.
            </p>
          </div>
          <LogoutButton destination="/operations/login" />
        </header>

        <nav className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/operations/drivers"
            className="rounded-xl border border-[#d9dfdc] bg-white px-4 py-3 text-sm font-bold hover:bg-[#f4f4ef]"
          >
            Drivers & assignments
          </Link>
          <Link
            href="/operations/vehicles"
            className="rounded-xl border border-[#d9dfdc] bg-white px-4 py-3 text-sm font-bold hover:bg-[#f4f4ef]"
          >
            Vehicles, pricing & conditions
          </Link>
        </nav>

        {bookingNotices[noticeKey] && (
          <p
            role="status"
            className={`mt-6 rounded-xl border p-4 text-sm font-semibold ${
              errorNotices.has(noticeKey)
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-green-200 bg-green-50 text-green-900"
            }`}
          >
            {bookingNotices[noticeKey]}
          </p>
        )}

        {bookings.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#e7e1d6] bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">No bookings yet</h2>
            <p className="mt-2 text-sm text-[#64716c]">
              Customer bookings will appear here.
            </p>
          </section>
        ) : (
          <div className="mt-8 space-y-5">
            {bookings.map((booking) => {
              const payment = booking.demoPayment;
              const isWithDriver = booking.rentalType
                .toLowerCase()
                .includes("with driver");
              const awaitingDecision =
                booking.status === "Pending" && payment?.status === "PENDING";
              const canAssignDriver =
                isWithDriver &&
                ["Confirmed", "Driver Assigned"].includes(booking.status);
              const canStartRental =
                ["Confirmed", "Driver Assigned"].includes(booking.status) &&
                (!isWithDriver || booking.driverId !== null);
              const bookingHistory =
                historyByBooking.get(String(booking.id)) ?? [];

              return (
                <section
                  key={booking.id}
                  className="rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#8a4a16]">
                        Booking #{booking.id}
                      </p>
                      <h2 className="mt-1 text-xl font-black">
                        {booking.vehicle.name}
                      </h2>
                      <p className="mt-1 text-sm text-[#64716c]">
                        {booking.vehicle.type} · {booking.rentalType} ·{" "}
                        {booking.rentalMode}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-bold ${statusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status === "Confirmed"
                        ? "Accepted"
                        : booking.status}
                    </span>
                  </div>

                  <dl className="mt-5 grid gap-4 border-t border-[#eeeae2] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <dt className="text-[#64716c]">Customer</dt>
                      <dd className="font-semibold">{booking.user.name}</dd>
                      <dd className="text-[#64716c]">{booking.user.email}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64716c]">Pickup</dt>
                      <dd className="font-semibold">
                        {booking.pickupDate.toLocaleDateString()} at{" "}
                        {booking.pickupTime}
                      </dd>
                      <dd className="text-[#64716c]">{booking.pickupLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64716c]">Return</dt>
                      <dd className="font-semibold">
                        {booking.returnDate.toLocaleDateString()}
                      </dd>
                      <dd className="text-[#64716c]">{booking.dropoffLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64716c]">Demo payment</dt>
                      <dd className="font-semibold">
                        {payment
                          ? `${payment.status} · ${money.format(
                              Number(payment.amount)
                            )}`
                          : "Not submitted"}
                      </dd>
                      {payment && (
                        <dd className="text-[#64716c]">
                          Submitted {payment.createdAt.toLocaleString()}
                        </dd>
                      )}
                    </div>
                    <div>
                      <dt className="text-[#64716c]">Total booking amount</dt>
                      <dd className="font-semibold">
                        {money.format(booking.totalAmount)}
                      </dd>
                    </div>
                    {booking.assignedDriver && (
                      <div>
                        <dt className="text-[#64716c]">Assigned driver</dt>
                        <dd className="font-semibold">
                          {booking.assignedDriver.name}
                        </dd>
                        <dd className="text-[#64716c]">
                          {booking.assignedDriver.email}
                        </dd>
                      </div>
                    )}
                    {booking.specialRequest && (
                      <div>
                        <dt className="text-[#64716c]">Customer request</dt>
                        <dd className="font-semibold">{booking.specialRequest}</dd>
                      </div>
                    )}
                  </dl>

                  {awaitingDecision && (
                    <div className="mt-6 flex flex-wrap gap-3 border-t border-[#eeeae2] pt-5">
                      <form action={acceptBookingRequest}>
                        <input
                          type="hidden"
                          name="bookingId"
                          value={booking.id}
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800"
                        >
                          Accept request
                        </button>
                      </form>
                      <form action={rejectBookingRequest}>
                        <input
                          type="hidden"
                          name="bookingId"
                          value={booking.id}
                        />
                        <button
                          type="submit"
                          className="rounded-xl border border-red-300 px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-50"
                        >
                          Reject request
                        </button>
                      </form>
                    </div>
                  )}

                  {canAssignDriver && (
                    <div className="mt-6 border-t border-[#eeeae2] pt-5">
                      {drivers.length > 0 ? (
                        <form
                          action={assignBookingDriver}
                          className="flex flex-col gap-3 sm:flex-row"
                        >
                          <input
                            type="hidden"
                            name="bookingId"
                            value={booking.id}
                          />
                          <label className="flex-1">
                            <span className="sr-only">Assign a driver</span>
                            <select
                              name="driverId"
                              required
                              defaultValue={booking.driverId?.toString() ?? ""}
                              className="w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                            >
                              <option value="" disabled>
                                Choose an active driver
                              </option>
                              {drivers.map((driver) => (
                                <option key={driver.id} value={driver.id}>
                                  {driver.name} ({driver.email})
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="submit"
                            className="rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white hover:bg-[#263b36]"
                          >
                            {booking.driverId ? "Update driver" : "Assign driver"}
                          </button>
                        </form>
                      ) : (
                        <p className="text-sm text-[#64716c]">
                          No active driver accounts are available to assign.
                        </p>
                      )}
                    </div>
                  )}

                  {(canStartRental ||
                    ["In Progress", "Driver Completed"].includes(booking.status)) && (
                    <div className="mt-5 border-t border-[#eeeae2] pt-5">
                      <form action={updateBookingStatus}>
                        <input
                          type="hidden"
                          name="bookingId"
                          value={booking.id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value={
                            ["In Progress", "Driver Completed"].includes(booking.status)
                              ? "Completed"
                              : "In Progress"
                          }
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white hover:bg-[#263b36]"
                        >
                          {booking.status === "Driver Completed"
                            ? "Approve driver completion"
                            : booking.status === "In Progress"
                              ? "Mark rental completed"
                              : "Start rental"}
                        </button>
                      </form>
                    </div>
                  )}

                  <details className="mt-5 border-t border-[#eeeae2] pt-4">
                    <summary className="cursor-pointer text-sm font-bold">
                      Booking history ({bookingHistory.length})
                    </summary>
                    {bookingHistory.length ? (
                      <ol className="mt-4 space-y-3">
                        {bookingHistory.map((history) => (
                          <li
                            key={history.id}
                            className="border-l-2 border-[#d7a04a] pl-3 text-sm"
                          >
                            <p className="font-semibold">
                              {history.action.replaceAll("_", " ")}
                            </p>
                            <p className="mt-1 text-[#64716c]">
                              {history.actor.name} ·{" "}
                              {history.createdAt.toLocaleString()}
                            </p>
                            {history.details && (
                              <p className="mt-1 break-words text-xs text-[#64716c]">
                                {history.details}
                              </p>
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-3 text-sm text-[#64716c]">
                        No history has been recorded for this booking yet.
                      </p>
                    )}
                  </details>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
