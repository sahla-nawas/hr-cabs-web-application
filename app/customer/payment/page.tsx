import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordDemoPayment } from "@/lib/booking/payment";

type PaymentPageProps = {
  params: Promise<{ bookingId: string }>;
  searchParams: Promise<{ payment?: string | string[] }>;
};

const money = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
});

export default async function PaymentPage({
  params,
  searchParams,
}: PaymentPageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "CUSTOMER") {
    redirect("/");
  }

  const [{ bookingId }, query] = await Promise.all([params, searchParams]);
  const id = Number(bookingId);

  if (
    !/^[1-9]\d*$/.test(bookingId) ||
    !Number.isSafeInteger(id) ||
    id > 2147483647
  ) {
    notFound();
  }

  const booking = await prisma.booking.findFirst({
    where: { id, userId: session.userId },
    select: {
      id: true,
      status: true,
      totalAmount: true,
      rentalType: true,
      pickupDate: true,
      returnDate: true,
      vehicle: { select: { name: true, type: true } },
      demoPayment: {
        select: { id: true, status: true, confirmedAt: true },
      },
    },
  });

  if (!booking) {
    notFound();
  }

  const demoPaymentsEnabled = process.env.NODE_ENV !== "production";

  if (booking.status === "Confirmed" && booking.demoPayment?.status === "CONFIRMED") {
    return (
      <main className="min-h-screen bg-[#fffdf6] px-4 py-10 text-[#172522]">
        <section className="mx-auto max-w-2xl rounded-3xl border border-green-200 bg-white p-8 shadow-sm">
          <p role="status" className="font-bold text-green-800">
            Operations accepted your booking request and confirmed the demo payment.
          </p>
          <h1 className="mt-3 text-2xl font-black">Payment complete</h1>
          <p className="mt-2 text-sm text-[#64716c]">
            Booking #{booking.id} · {money.format(booking.totalAmount)}
          </p>
          <Link
            href="/customer/bookings"
            className="mt-6 inline-flex rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white"
          >
            View my bookings
          </Link>
        </section>
      </main>
    );
  }

  if (booking.status === "Pending" && booking.demoPayment?.status === "PENDING") {
    return (
      <main className="min-h-screen bg-[#fffdf6] px-4 py-10 text-[#172522]">
        <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-8 shadow-sm">
          <p role="status" className="font-bold text-amber-900">
            Demo payment submitted. Your booking is waiting for Operations confirmation.
          </p>
          <h1 className="mt-3 text-2xl font-black">Payment under review</h1>
          <p className="mt-2 text-sm text-[#64716c]">
            Booking #{booking.id} · {money.format(booking.totalAmount)}
          </p>
          <Link
            href="/customer/bookings"
            className="mt-6 inline-flex rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white"
          >
            View my bookings
          </Link>
        </section>
      </main>
    );
  }

  if (booking.demoPayment) {
    redirect("/customer/bookings");
  }

  if (booking.status !== "Pending") {
    redirect("/customer/bookings");
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] px-4 py-10 text-[#172522]">
      <div className="mx-auto max-w-3xl">
        <Link href="/customer/bookings" className="text-sm font-semibold underline">
          Back to my bookings
        </Link>

        <section className="mt-5 rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a4a16]">
            Booking payment
          </p>
          <h1 className="mt-2 text-3xl font-black">Complete your payment</h1>
          <p className="mt-2 text-sm text-[#64716c]">
            Booking #{booking.id} · {booking.vehicle.name}
          </p>

          {query.payment === "unavailable" && (
            <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              This booking can no longer be paid. Check its current status in My Bookings.
            </p>
          )}

          <dl className="mt-6 space-y-3 border-t border-[#eeeae2] pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#64716c]">Vehicle type</dt>
              <dd className="font-semibold">{booking.vehicle.type}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#64716c]">Rental type</dt>
              <dd className="font-semibold">{booking.rentalType}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#64716c]">Pickup</dt>
              <dd className="font-semibold">{booking.pickupDate.toLocaleDateString()}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#64716c]">Return</dt>
              <dd className="font-semibold">{booking.returnDate.toLocaleDateString()}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#eeeae2] pt-4 text-base">
              <dt className="font-bold">Full amount due</dt>
              <dd className="font-black">{money.format(booking.totalAmount)}</dd>
            </div>
          </dl>

          {demoPaymentsEnabled ? (
            <form action={recordDemoPayment} className="mt-6">
              <input type="hidden" name="bookingId" value={booking.id} />
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Demo only: use test values, not a real card. Card fields stay in your
                browser and are not sent to or stored by this app. No money is charged.
              </div>
              {/* Keep card inputs unnamed so their values are excluded from submitted FormData. */}
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-semibold">Name on card</span>
                  <input
                    type="text"
                    maxLength={80}
                    autoComplete="off"
                    required
                    className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3 outline-none focus:border-[#172522]"
                    placeholder="Test cardholder"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold">Card number</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    pattern="[0-9 ]{12,19}"
                    autoComplete="off"
                    required
                    className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3 outline-none focus:border-[#172522]"
                    placeholder="Test card number"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold">Expiry date</span>
                    <input
                      type="month"
                      autoComplete="off"
                      required
                      className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold">Security code</span>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      pattern="[0-9]{3,4}"
                      autoComplete="off"
                      required
                      className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3 outline-none focus:border-[#172522]"
                      placeholder="3-4 digits"
                    />
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-[#172522] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#263b36]"
              >
                Submit demo payment · {money.format(booking.totalAmount)}
              </button>
            </form>
          ) : (
            <p role="status" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Demo payments are unavailable in production. No payment has been recorded and the booking remains pending.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
