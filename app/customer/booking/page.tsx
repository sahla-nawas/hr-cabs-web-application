"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Vehicle = {
  id: number;
  name: string;
  type: string;
  year: number;
  colour: string;
  status: string;
  selfDrivePrice: number;
  withDriverPrice: number;
  depositAmount: number;
  includedDistance: number;
  extraDistancePrice: number;
};

function BookingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

 const vehicleId = searchParams.get("vehicleId");

console.log("Booking vehicleId:", vehicleId);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);

  const [rentalType, setRentalType] = useState("Self Drive");
  const [rentalMode, setRentalMode] = useState("Daily");

  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupTime, setPickupTime] = useState("09:00");

  const [pickupLocation, setPickupLocation] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
  async function loadVehicle() {
    console.log("Booking vehicleId:", vehicleId);

    if (!vehicleId) {
      console.error("No vehicleId found in URL");
      setLoadingVehicle(false);
      return;
    }

    try {
      const response = await fetch(`/api/vehicles/${vehicleId}`);

      console.log("Vehicle API URL:", `/api/vehicles/${vehicleId}`);
      console.log("Vehicle API status:", response.status);

      const data = await response.json();

      console.log("Vehicle API response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Vehicle not found");
      }

      setVehicle(data.vehicle);
    } catch (error) {
      console.error("Vehicle loading error:", error);
      setVehicle(null);
    } finally {
      setLoadingVehicle(false);
    }
  }

  loadVehicle();
}, [vehicleId]);

  function calculateDays() {
    if (!pickupDate || !returnDate) {
      return 0;
    }

    const start = new Date(pickupDate);
    const end = new Date(returnDate);

    const difference =
      end.getTime() - start.getTime();

    const days = Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    );

    return days > 0 ? days : 0;
  }

  const numberOfDays = calculateDays();

  const dailyRate = vehicle
    ? rentalType === "With Driver"
      ? vehicle.withDriverPrice
      : vehicle.selfDrivePrice
    : 0;
  const baseAmount = dailyRate * numberOfDays;
  const deposit = vehicle?.depositAmount ?? 0;

  const totalAmount = baseAmount + deposit;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");

    if (!vehicle) {
      setMessage("Vehicle information is unavailable.");
      return;
    }

    if (!pickupDate || !returnDate) {
      setMessage("Please select your pickup and return dates.");
      return;
    }

    if (numberOfDays <= 0) {
      setMessage("Return date must be after pickup date.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          rentalType,
          rentalMode,
          pickupDate,
          returnDate,
          pickupTime,
          pickupLocation,
          dropoffLocation,
          specialRequest,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || "Unable to create booking."
        );
        return;
      }

      if (!Number.isInteger(data.booking?.id) || data.booking.id < 1) {
        setMessage("Booking created, but its payment page could not be opened. Check My Bookings to continue.");
        return;
      }

      router.push(`/customer/payment/${data.booking.id}`);
      router.refresh();
    } catch (error) {
      console.error(error);

      setMessage(
        "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingVehicle) {
    return (
      <main className="min-h-screen bg-[#f6f8f7] p-8">
        <p className="text-sm text-slate-600">
          Loading vehicle...
        </p>
      </main>
    );
  }

  if (!vehicle) {
    return (
      <main className="min-h-screen bg-[#f6f8f7] p-8">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-[#172522]">
            Vehicle not found
          </h1>

          <p className="mt-2 text-slate-600">
            We could not find the selected vehicle.
          </p>

          <Link
            href="/customer"
            className="mt-6 inline-flex rounded-xl bg-[#172522] px-5 py-3 text-sm font-semibold text-white"
          >
            Back to vehicles
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f8f7]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/customer"
            className="text-xl font-bold tracking-tight text-[#172522]"
          >
            HR CABS
          </Link>

          <Link
            href="/customer"
            className="text-sm font-medium text-slate-600 hover:text-[#172522]"
          >
            Back to vehicles
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Vehicle booking
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#172522]">
            Book {vehicle.name}
          </h1>

          <p className="mt-2 text-slate-600">
            Complete your trip details below.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white p-6 shadow-sm"
          >
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-[#172522]">
                  Rental details
                </h2>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Rental type
                    </span>

                    <select
                      value={rentalType}
                      onChange={(event) =>
                        setRentalType(event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    >
                      <option>Self Drive</option>
                      <option>With Driver</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Rental mode
                    </span>

                    <select
                      value={rentalMode}
                      onChange={(event) =>
                        setRentalMode(event.target.value)
                      }
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    >
                      <option>Daily</option>
                      <option>Weekly</option>
                    </select>
                  </label>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#172522]">
                  Trip dates
                </h2>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Pickup date
                    </span>

                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(event) =>
                        setPickupDate(event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Return date
                    </span>

                    <input
                      type="date"
                      value={returnDate}
                      onChange={(event) =>
                        setReturnDate(event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Pickup time
                    </span>

                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(event) =>
                        setPickupTime(event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#172522]">
                  Locations
                </h2>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Pickup location
                    </span>

                    <input
                      type="text"
                      value={pickupLocation}
                      onChange={(event) =>
                        setPickupLocation(event.target.value)
                      }
                      placeholder="Enter pickup location"
                      required
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">
                      Drop-off location
                    </span>

                    <input
                      type="text"
                      value={dropoffLocation}
                      onChange={(event) =>
                        setDropoffLocation(event.target.value)
                      }
                      placeholder="Enter drop-off location"
                      required
                      className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                    />
                  </label>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#172522]">
                  Special request
                </h2>

                <textarea
                  value={specialRequest}
                  onChange={(event) =>
                    setSpecialRequest(event.target.value)
                  }
                  placeholder="Any additional requirements?"
                  rows={4}
                  className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
                />
              </div>

              {message && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#172522] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#263b36] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Preparing payment..."
                  : "Continue to payment"}
              </button>
            </div>
          </form>

          <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Booking summary
            </p>

            <h2 className="mt-3 text-xl font-bold text-[#172522]">
              {vehicle.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {vehicle.type} · {vehicle.year}
            </p>

            <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">
                  Daily rate
                </span>

                <span className="font-medium text-slate-800">
                  LKR {dailyRate.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">
                  Number of days
                </span>

                <span className="font-medium text-slate-800">
                  {numberOfDays || 0}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">
                  Rental amount
                </span>

                <span className="font-medium text-slate-800">
                  LKR {baseAmount.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">
                  Security deposit
                </span>

                <span className="font-medium text-slate-800">
                  LKR {deposit.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Included distance</span>
                <span className="font-medium text-slate-800">
                  {vehicle.includedDistance.toLocaleString()} km
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Extra distance</span>
                <span className="font-medium text-slate-800">
                  LKR {vehicle.extraDistancePrice.toLocaleString()} / km
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-4">
                <span className="font-semibold text-[#172522]">
                  Total
                </span>

                <span className="text-lg font-bold text-[#172522]">
                  LKR {totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f6f8f7] p-8">
          <p>Loading booking...</p>
        </main>
      }
    >
      <BookingContent />
    </Suspense>
  );
}