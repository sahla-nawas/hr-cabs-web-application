import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { assignBookingDriver } from "@/lib/booking/payment";
import LogoutButton from "@/app/components/LogoutButton";

type OperationsDriversPageProps = {
  searchParams: Promise<{ booking?: string | string[] }>;
};

const assignmentNotices: Record<string, string> = {
  "driver-assigned": "Driver assignment saved.",
  "driver-conflict": "That driver already has a booking during those dates.",
  unavailable: "The booking or driver is no longer available for assignment.",
  invalid: "Choose a valid active driver for this booking.",
};

export default async function OperationsDriversPage({
  searchParams,
}: OperationsDriversPageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/operations/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const [query, drivers, bookings] = await Promise.all([
    searchParams,
    prisma.user.findMany({
      where: { role: "DRIVER" },
      select: {
        id: true,
        name: true,
        email: true,
        accountStatus: true,
        _count: { select: { assignedBookings: true } },
        assignedBookings: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            status: true,
            pickupDate: true,
            returnDate: true,
            vehicle: { select: { name: true } },
          },
        },
      },
      orderBy: [{ accountStatus: "asc" }, { name: "asc" }],
    }),
    prisma.booking.findMany({
      where: { status: { in: ["Confirmed", "Driver Assigned"] } },
      include: {
        user: { select: { name: true, email: true } },
        vehicle: { select: { name: true, type: true } },
        assignedDriver: {
          select: { id: true, name: true, email: true, accountStatus: true },
        },
      },
      orderBy: [{ pickupDate: "asc" }, { pickupTime: "asc" }],
    }),
  ]);
  const eligibleBookings = bookings.filter((booking) =>
    booking.rentalType.toLowerCase().includes("with driver")
  );
  const activeDrivers = drivers.filter(
    (driver) => driver.accountStatus === "ACTIVE"
  );
  const noticeKey =
    typeof query.booking === "string" ? query.booking : "";

  return (
    <main className="min-h-screen bg-[#fffdf6] px-4 py-10 text-[#172522]">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <Link href="/operations" className="text-sm font-semibold underline">
              Back to booking management
            </Link>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Operations
            </p>
            <h1 className="mt-3 text-4xl font-black">Driver management</h1>
            <p className="mt-2 text-sm text-[#64716c]">
              Assign active drivers to accepted bookings that include driver service.
              Review driver accounts and recent assignments below.
            </p>
          </div>
          <LogoutButton destination="/operations/login" />
        </header>

        {assignmentNotices[noticeKey] && (
          <p
            role="status"
            className={`mt-6 rounded-xl border p-4 text-sm font-semibold ${
              noticeKey === "driver-conflict" ||
              noticeKey === "unavailable" ||
              noticeKey === "invalid"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-green-200 bg-green-50 text-green-900"
            }`}
          >
            {assignmentNotices[noticeKey]}
          </p>
        )}

        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-2xl font-black">Bookings needing a driver</h2>
            <p className="mt-1 text-sm text-[#64716c]">
              Accept the booking in Booking Management first. You can then
              assign or change its driver here.
            </p>
          </div>

          {eligibleBookings.length === 0 ? (
            <p className="rounded-2xl border border-[#e7e1d6] bg-white p-6 text-sm text-[#64716c]">
              No accepted bookings currently need a driver assignment.
            </p>
          ) : (
            <div className="space-y-4">
              {eligibleBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8a4a16]">
                        Booking #{booking.id} · {booking.status}
                      </p>
                      <h3 className="mt-1 text-lg font-black">
                        {booking.vehicle.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#64716c]">
                        {booking.vehicle.type} · {booking.user.name} (
                        {booking.user.email})
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {booking.pickupDate.toLocaleDateString()} at{" "}
                      {booking.pickupTime}
                    </p>
                  </div>

                  <p className="mt-3 text-sm text-[#64716c]">
                    {booking.pickupLocation} → {booking.dropoffLocation}
                  </p>
                  {booking.assignedDriver && (
                    <p className="mt-3 text-sm">
                      Current driver:{" "}
                      <span className="font-bold">
                        {booking.assignedDriver.name}
                      </span>
                      {booking.assignedDriver.accountStatus !== "ACTIVE" &&
                        " (inactive; select an active driver to replace)"}
                    </p>
                  )}

                  {activeDrivers.length > 0 ? (
                    <form
                      action={assignBookingDriver}
                      className="mt-5 flex flex-col gap-3 sm:flex-row"
                    >
                      <input
                        type="hidden"
                        name="bookingId"
                        value={booking.id}
                      />
                      <input type="hidden" name="returnTo" value="drivers" />
                      <label className="flex-1">
                        <span className="sr-only">
                          Assign a driver to booking {booking.id}
                        </span>
                        <select
                          name="driverId"
                          required
                          defaultValue={
                            booking.assignedDriver?.accountStatus === "ACTIVE"
                              ? booking.assignedDriver.id.toString()
                              : ""
                          }
                          className="w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                        >
                          <option value="" disabled>
                            Choose an active driver
                          </option>
                          {activeDrivers.map((driver) => (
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
                        {booking.assignedDriver ? "Change driver" : "Assign driver"}
                      </button>
                    </form>
                  ) : (
                    <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                      No active drivers are available. An Admin must approve
                      or activate a driver account first.
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-black">Driver accounts</h2>
        {drivers.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#e7e1d6] bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">No driver accounts</h2>
            <p className="mt-2 text-sm text-[#64716c]">
              An administrator must create or activate driver accounts.
            </p>
          </section>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {drivers.map((driver) => (
              <section
                key={driver.id}
                className="rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8a4a16]">
                      Driver #{driver.id}
                    </p>
                    <h2 className="mt-1 text-xl font-black">{driver.name}</h2>
                    <p className="mt-1 text-sm text-[#64716c]">{driver.email}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      driver.accountStatus === "ACTIVE"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {driver.accountStatus}
                  </span>
                </div>

                <p className="mt-5 border-t border-[#eeeae2] pt-4 text-sm">
                  Total assigned bookings:{" "}
                  <span className="font-bold">
                    {driver._count.assignedBookings}
                  </span>
                </p>

                {driver.assignedBookings.length > 0 ? (
                  <ol className="mt-4 space-y-3">
                    {driver.assignedBookings.map((booking) => (
                      <li
                        key={booking.id}
                        className="rounded-xl bg-[#f7f6f1] p-4 text-sm"
                      >
                        <p className="font-bold">
                          Booking #{booking.id} · {booking.vehicle.name}
                        </p>
                        <p className="mt-1 text-[#64716c]">
                          {booking.status} ·{" "}
                          {booking.pickupDate.toLocaleDateString()}–{" "}
                          {booking.returnDate.toLocaleDateString()}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-4 text-sm text-[#64716c]">
                    No bookings have been assigned to this driver.
                  </p>
                )}
              </section>
            ))}
          </div>
        )}
        </section>
      </div>
    </main>
  );
}
