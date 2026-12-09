import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateVehicleSettings } from "@/lib/operations/vehicles";
import LogoutButton from "@/app/components/LogoutButton";

type OperationsVehiclesPageProps = {
  searchParams: Promise<{ vehicle?: string | string[] }>;
};

const notices: Record<string, string> = {
  updated: "Vehicle availability, pricing, and rental conditions were saved.",
  invalid: "Enter valid prices and conditions. At least one rental rate must be greater than zero.",
  unavailable: "That vehicle could not be found.",
};

export default async function OperationsVehiclesPage({
  searchParams,
}: OperationsVehiclesPageProps) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const query = await searchParams;
  const noticeKey = typeof query.vehicle === "string" ? query.vehicle : "";
  const vehicles = await prisma.vehicle.findMany({
    orderBy: [{ status: "asc" }, { name: "asc" }],
  });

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
            <h1 className="mt-3 text-4xl font-black">Vehicles, pricing & conditions</h1>
            <p className="mt-2 text-sm text-[#64716c]">
              Changes apply to new bookings. Existing bookings keep their saved totals.
              Rates are per day; mileage and excess-distance values are per rental and km.
            </p>
          </div>
          <LogoutButton destination="/operations/login" />
        </header>

        {notices[noticeKey] && (
          <p
            role={noticeKey === "updated" ? "status" : "alert"}
            className={`mt-6 rounded-xl border p-4 text-sm font-semibold ${
              noticeKey === "updated"
                ? "border-green-200 bg-green-50 text-green-900"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {notices[noticeKey]}
          </p>
        )}

        {vehicles.length === 0 ? (
          <section className="mt-8 rounded-3xl border border-[#e7e1d6] bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold">No vehicles found</h2>
          </section>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {vehicles.map((vehicle) => (
              <section
                key={vehicle.id}
                className="rounded-3xl border border-[#e7e1d6] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8a4a16]">
                      Vehicle #{vehicle.id}
                    </p>
                    <h2 className="mt-1 text-xl font-black">{vehicle.name}</h2>
                    <p className="mt-1 text-sm text-[#64716c]">
                      {vehicle.type} · {vehicle.year} · {vehicle.colour}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f4f1e9] px-3 py-1 text-xs font-bold">
                    {vehicle.status}
                  </span>
                </div>

                <form action={updateVehicleSettings} className="mt-6 space-y-4">
                  <input
                    type="hidden"
                    name="vehicleId"
                    value={vehicle.id}
                  />
                  <label className="block">
                    <span className="text-sm font-semibold">Availability</span>
                    <select
                      name="status"
                      defaultValue={vehicle.status}
                      required
                      className="mt-2 w-full rounded-xl border border-[#d9dfdc] bg-white px-4 py-3"
                    >
                      {!["Available", "Unavailable", "Maintenance"].includes(
                        vehicle.status
                      ) && (
                        <option value={vehicle.status}>
                          Keep current status: {vehicle.status}
                        </option>
                      )}
                      <option value="Available">Available</option>
                      <option value="Unavailable">Unavailable</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-sm font-semibold">
                        Self-drive rate (LKR/day)
                      </span>
                      <input
                        type="number"
                        name="selfDrivePrice"
                        min="0"
                        step="0.01"
                        defaultValue={vehicle.selfDrivePrice}
                        required
                        className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-semibold">
                        With-driver rate (LKR/day)
                      </span>
                      <input
                        type="number"
                        name="withDriverPrice"
                        min="0"
                        step="0.01"
                        defaultValue={vehicle.withDriverPrice}
                        required
                        className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-semibold">
                        Security deposit (LKR)
                      </span>
                      <input
                        type="number"
                        name="depositAmount"
                        min="0"
                        step="0.01"
                        defaultValue={vehicle.depositAmount}
                        required
                        className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                      />
                    </label>
                    <label className="block">
                      <span className="text-sm font-semibold">
                        Included distance (km)
                      </span>
                      <input
                        type="number"
                        name="includedDistance"
                        min="0"
                        step="1"
                        defaultValue={vehicle.includedDistance}
                        required
                        className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                      />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="text-sm font-semibold">
                        Extra distance rate (LKR/km)
                      </span>
                      <input
                        type="number"
                        name="extraDistancePrice"
                        min="0"
                        step="0.01"
                        defaultValue={vehicle.extraDistancePrice}
                        required
                        className="mt-2 w-full rounded-xl border border-[#d9dfdc] px-4 py-3"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#263b36]"
                  >
                    Save vehicle settings
                  </button>
                </form>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
