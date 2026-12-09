"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DriverLocationSharing from "./DriverLocationSharing";

type Activity = {
  id: number;
  action: string;
  createdAt: string;
  actor: { name: string };
};

type DriverBooking = {
  id: number;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  rentalType: string;
  rentalMode: string;
  status: string;
  totalAmount: number;
  numberOfDays: number;
  specialRequest: string | null;
  user: { name: string; email: string; phone: string | null };
  vehicle: { name: string; type: string; year: number; colour: string };
  history: Activity[];
};

type DriverAction = "ACCEPT" | "REJECT" | "START" | "COMPLETE";
type Filter = "assigned" | "upcoming" | "completed";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "assigned", label: "My assigned trips" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Trip history" },
];

function statusStyle(status: string) {
  if (status === "Completed") return "bg-green-100 text-green-800";
  if (status === "Driver Completed") return "bg-purple-100 text-purple-800";
  if (status === "In Progress") return "bg-blue-100 text-blue-800";
  if (status === "Driver Assigned") return "bg-amber-100 text-amber-900";
  return "bg-gray-100 text-gray-700";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DriverDashboard({
  driverName,
}: {
  driverName: string;
}) {
  const router = useRouter();
  const [bookings, setBookings] = useState<DriverBooking[]>([]);
  const [filter, setFilter] = useState<Filter>("assigned");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchBookings = useCallback(async () => {
    const response = await fetch("/api/driver/bookings", {
      cache: "no-store",
    });

    if (response.status === 401) {
      router.replace("/driver/login");
      return null;
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Unable to load your trips.");
    }

    return data.bookings as DriverBooking[];
  }, [router]);

  useEffect(() => {
    let active = true;

    async function loadInitialBookings() {
      try {
        const latestBookings = await fetchBookings();
        if (active && latestBookings) setBookings(latestBookings);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load your trips."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInitialBookings();
    return () => {
      active = false;
    };
  }, [fetchBookings]);

  const assignedBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          !["Completed", "Rejected", "Cancelled"].includes(booking.status)
      ),
    [bookings]
  );
  const completedBookings = useMemo(
    () =>
      bookings.filter((booking) =>
        ["Driver Completed", "Completed"].includes(booking.status)
      ),
    [bookings]
  );
  const upcomingBookings = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return assignedBookings.filter(
      (booking) => new Date(booking.pickupDate) >= today
    );
  }, [assignedBookings]);

  const displayedBookings =
    filter === "completed"
      ? completedBookings
      : filter === "upcoming"
        ? upcomingBookings
        : assignedBookings;

  async function handleAction(booking: DriverBooking, action: DriverAction) {
    if (actionId !== null) return;
    if (
      action === "REJECT" &&
      !window.confirm("Reject this trip assignment?")
    ) {
      return;
    }
    if (
      action === "COMPLETE" &&
      !window.confirm("Confirm that you have completed this trip?")
    ) {
      return;
    }

    setActionId(booking.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/driver/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: booking.id, action }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update this trip.");
      }

      setMessage(data.message);
      const latestBookings = await fetchBookings();
      if (latestBookings) setBookings(latestBookings);
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Unable to update this trip."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Unable to sign out.");
      }
    } catch (logoutError) {
      console.error("Driver logout failed:", logoutError);
    } finally {
      router.replace("/driver/login");
      router.refresh();
    }
  }

  async function refresh() {
    setRefreshing(true);
    setError("");
    try {
      const latestBookings = await fetchBookings();
      if (latestBookings) setBookings(latestBookings);
    } catch (refreshError) {
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to refresh your trips."
      );
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f4ea] text-[#17251f]">
      <header className="bg-[#10291f] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f1c247]">
              HR Cabs Driver Portal
            </p>
            <h1 className="mt-1 text-2xl font-black">Welcome, {driverName}</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="border border-white/40 px-4 py-2 text-sm font-bold hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8b6a35]">
              Your work at a glance
            </p>
            <h2 className="mt-2 text-3xl font-black">Driver dashboard</h2>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={loading || refreshing}
            className="border border-[#d8cba9] bg-white px-4 py-2 text-sm font-bold hover:bg-[#fff9e7] disabled:opacity-60"
          >
            {refreshing ? "Refreshing..." : "Refresh trips"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-5 border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {message}
          </p>
        )}

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["Assigned trips", assignedBookings.length],
            ["Upcoming trips", upcomingBookings.length],
            ["Trip history", completedBookings.length],
          ].map(([label, count]) => (
            <article
              key={String(label)}
              className="border border-[#e7ddc6] border-l-4 border-l-[#f1c247] bg-white p-5"
            >
              <p className="text-sm text-[#8b6a35]">{label}</p>
              <p className="mt-2 text-3xl font-black">{loading ? "…" : count}</p>
            </article>
          ))}
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap gap-2 border-b border-[#e7ddc6]">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`border-b-2 px-4 py-3 text-sm font-bold ${
                  filter === item.value
                    ? "border-[#a67c2e] text-[#713b16]"
                    : "border-transparent text-[#786f5e] hover:text-[#17251f]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            {loading ? (
              <p className="border border-[#e7ddc6] bg-white p-8 text-center text-sm text-[#8b6a35]">
                Loading your trips...
              </p>
            ) : displayedBookings.length === 0 ? (
              <p className="border border-[#e7ddc6] bg-white p-8 text-center text-sm text-[#8b6a35]">
                No trips in this section yet.
              </p>
            ) : (
              displayedBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="border border-[#e7ddc6] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8b6a35]">
                        Booking #{booking.id}
                      </p>
                      <h3 className="mt-1 text-xl font-black">{booking.vehicle.name}</h3>
                      <p className="mt-1 text-sm text-[#786f5e]">
                        {booking.vehicle.year} {booking.vehicle.type} · {booking.vehicle.colour}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>

                  <dl className="mt-5 grid gap-4 border-t border-[#eee7d8] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <dt className="text-[#8b6a35]">Pickup</dt>
                      <dd className="mt-1 font-semibold">
                        {formatDate(booking.pickupDate)} at {booking.pickupTime}
                      </dd>
                      <dd className="mt-1 text-[#786f5e]">{booking.pickupLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-[#8b6a35]">Return</dt>
                      <dd className="mt-1 font-semibold">{formatDate(booking.returnDate)}</dd>
                      <dd className="mt-1 text-[#786f5e]">{booking.dropoffLocation}</dd>
                    </div>
                    <div>
                      <dt className="text-[#8b6a35]">Customer</dt>
                      <dd className="mt-1 font-semibold">{booking.user.name}</dd>
                      <dd className="mt-1 break-all text-[#786f5e]">{booking.user.email}</dd>
                      {booking.user.phone && (
                        <dd className="mt-1 text-[#786f5e]">{booking.user.phone}</dd>
                      )}
                    </div>
                    <div>
                      <dt className="text-[#8b6a35]">Rental details</dt>
                      <dd className="mt-1 font-semibold">{booking.rentalType} · {booking.rentalMode}</dd>
                      <dd className="mt-1 text-[#786f5e]">
                        {booking.numberOfDays} {booking.numberOfDays === 1 ? "day" : "days"}
                      </dd>
                    </div>
                  </dl>

                  {booking.specialRequest && (
                    <p className="mt-4 border-l-2 border-[#f1c247] bg-[#fff9e7] px-4 py-3 text-sm">
                      <span className="font-bold">Customer request: </span>
                      {booking.specialRequest}
                    </p>
                  )}

                  {booking.status === "Driver Assigned" && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-[#eee7d8] pt-5">
                      <button
                        type="button"
                        disabled={actionId !== null}
                        onClick={() => handleAction(booking, "ACCEPT")}
                        className="bg-[#10291f] px-5 py-3 text-sm font-bold text-white hover:bg-[#244836] disabled:opacity-60"
                      >
                        {actionId === booking.id ? "Updating..." : "Accept trip"}
                      </button>
                      <button
                        type="button"
                        disabled={actionId !== null}
                        onClick={() => handleAction(booking, "REJECT")}
                        className="border border-red-300 px-5 py-3 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        Reject assignment
                      </button>
                    </div>
                  )}
                  {booking.status === "Confirmed" && (
                    <div className="mt-5 border-t border-[#eee7d8] pt-5">
                      <button
                        type="button"
                        disabled={actionId !== null}
                        onClick={() => handleAction(booking, "START")}
                        className="bg-[#10291f] px-5 py-3 text-sm font-bold text-white hover:bg-[#244836] disabled:opacity-60"
                      >
                        {actionId === booking.id ? "Updating..." : "Start trip"}
                      </button>
                    </div>
                  )}
                  {booking.status === "In Progress" && (
                    <div className="mt-5 border-t border-[#eee7d8] pt-5">
                      <button
                        type="button"
                        disabled={actionId !== null}
                        onClick={() => handleAction(booking, "COMPLETE")}
                        className="bg-[#f1c247] px-5 py-3 text-sm font-bold text-[#17251f] hover:bg-[#e6b536] disabled:opacity-60"
                      >
                        {actionId === booking.id ? "Updating..." : "Report trip complete"}
                      </button>
                      <DriverLocationSharing bookingId={booking.id} />
                    </div>
                  )}
                  {booking.status === "Driver Completed" && (
                    <p className="mt-5 border-t border-[#eee7d8] pt-5 text-sm text-purple-800">
                      Trip completion submitted. Waiting for Operations review.
                    </p>
                  )}

                  <details className="mt-5 border-t border-[#eee7d8] pt-4">
                    <summary className="cursor-pointer text-sm font-bold">
                      Trip activity ({booking.history.length})
                    </summary>
                    {booking.history.length > 0 ? (
                      <ol className="mt-4 space-y-3">
                        {booking.history.map((activity) => (
                          <li key={activity.id} className="border-l-2 border-[#f1c247] pl-3 text-sm">
                            <p className="font-semibold">{activity.action.replaceAll("_", " ")}</p>
                            <p className="mt-1 text-xs text-[#8b6a35]">
                              {activity.actor.name} · {new Date(activity.createdAt).toLocaleString()}
                            </p>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-3 text-sm text-[#786f5e]">No trip activity yet.</p>
                    )}
                  </details>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
