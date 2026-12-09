import Image from "next/image";
import Link from "next/link";
import CustomerHeroSlider from "../customer/CustomerHeroSlider";
import LogoutButton from "./LogoutButton";
import type { Vehicle } from "@prisma/client";

type CatalogUser = {
  name: string;
  role: string;
};

type VehicleCatalogPageProps = {
  vehicles: Vehicle[];
  user?: CatalogUser;
  vehicleLoadError?: string;
  settings?: {
    bookingsEnabled: boolean;
    supportEmail: string;
    supportPhone: string;
  };
};

function getVehicleImage(vehicle: Vehicle) {
  const vehicleDescription = `${vehicle.name} ${vehicle.type}`.toLowerCase();

  if (vehicleDescription.includes("hiace")) {
    return {
      src: "/vehicles/toyota-hiace-super-gl.jpg",
      alt: `Toyota HiAce similar to ${vehicle.name}`,
    };
  }

  if (vehicleDescription.includes("every")) {
    return {
      src: "/vehicles/suzuki-every-white.jpg",
      alt: `Suzuki Every similar to ${vehicle.name}`,
    };
  }

  if (vehicleDescription.includes("wagonr") || vehicleDescription.includes("wagon r")) {
    const colour = vehicle.colour.toLowerCase();
    const image =
      colour === "blue"
        ? "/vehicles/wagonr-blue.jpg"
        : colour === "white"
          ? "/vehicles/wagonr-white.jpg"
          : colour === "purple"
            ? "/vehicles/wagonr-purple.jpg"
            : colour === "black"
              ? "/vehicles/wagonr-black.jpg"
              : "/vehicles/wagonr-pexels.jpg";

    return {
      src: image,
      alt: `Suzuki Wagon R similar to ${vehicle.name}`,
    };
  }

  return {
    src: "/vehicles/parking-row-pexels.jpg",
    alt: "HR Cabs vehicles",
  };
}

export default function VehicleCatalogPage({
  vehicles,
  user,
  vehicleLoadError,
  settings = {
    bookingsEnabled: true,
    supportEmail: "support@hrcabs.lk",
    supportPhone: "",
  },
}: VehicleCatalogPageProps) {
  const supportHref = !user
    ? "/login"
    : user.role === "CUSTOMER_SUPPORT"
      ? "/customer-support-officer"
      : user.role === "CUSTOMER"
        ? "/customer/support"
        : user.role === "ADMIN"
          ? "/admin"
          : "/login";

  return (
    <main className="min-h-screen bg-[#fffdf6] text-[#172522]">
      <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e9e3] pb-4">
          <Link
            href="/"
            aria-label="HR Cabs home"
            className="inline-flex items-center gap-3"
          >
            <span className="grid size-11 place-items-center rounded-xl border-2 border-[#172522] text-sm font-black tracking-[0.12em]">
              HR
            </span>
            <span className="text-xl font-black tracking-[0.08em]">CABS</span>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-5">
            <a
              href="#vehicles"
              aria-current="page"
              className="border-b-2 border-[#a35a1a] px-3 py-2 text-sm font-bold text-[#71370e]"
            >
              Vehicles
            </a>
            {user && (
              <Link
                href="/customer/bookings"
                className="px-3 py-2 text-sm font-semibold text-[#64716c] transition hover:text-[#172522]"
              >
                My bookings
              </Link>
            )}
            {user && (
              <Link
                href="/customer/tracking"
                className="px-3 py-2 text-sm font-semibold text-[#64716c] transition hover:text-[#172522]"
              >
                Track rides
              </Link>
            )}
            {user ? (
              <Link
                href={supportHref}
                className="hidden px-3 py-2 text-sm font-semibold text-[#64716c] transition hover:text-[#172522] sm:inline-block"
              >
                Support
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden px-3 py-2 text-sm font-semibold text-[#64716c] transition hover:text-[#172522] sm:inline-block"
              >
                Support
              </Link>
            )}
            {settings.supportPhone && (
              <a
                href={`tel:${settings.supportPhone}`}
                className="hidden px-3 py-2 text-sm font-semibold text-[#64716c] transition hover:text-[#172522] sm:inline-block"
              >
                {settings.supportPhone}
              </a>
            )}
          </nav>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/customer/account"
                className="inline-flex items-center gap-2 rounded-xl border border-[#cfd2c8] bg-white px-3 py-2 text-sm font-bold transition hover:border-[#a35a1a]"
              >
                <span className="grid size-7 place-items-center rounded-full bg-[#172522] text-xs text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline">{user.name}</span>
              </Link>
              <LogoutButton destination="/login" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3 py-2 text-sm font-bold text-[#172522] transition hover:text-[#8a4a16]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#172522] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#2d423b]"
              >
                Register
              </Link>
            </div>
          )}
        </header>

        <CustomerHeroSlider />

        <section
          aria-label="Trip details"
          className="relative z-10 mx-auto -mt-5 grid max-w-[1220px] gap-px overflow-hidden rounded-2xl border border-[#e7e9e3] bg-[#e7e9e3] shadow-[0_12px_35px_rgba(23,37,34,0.08)] sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_auto]"
        >
          <label className="flex min-h-[76px] flex-col justify-center bg-white px-5 py-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a4a16]">
              Pickup location
            </span>
            <input
              aria-label="Pickup location"
              placeholder="Where are you going?"
              className="mt-1 w-full bg-transparent text-sm font-semibold text-[#172522] outline-none placeholder:font-normal placeholder:text-[#89928c]"
            />
          </label>
          <label className="flex min-h-[76px] flex-col justify-center bg-white px-5 py-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a4a16]">
              Pick-up date
            </span>
            <input
              aria-label="Pick-up date"
              type="date"
              className="mt-1 w-full bg-transparent text-sm font-semibold text-[#172522] outline-none"
            />
          </label>
          <label className="flex min-h-[76px] flex-col justify-center bg-white px-5 py-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a4a16]">
              Return date
            </span>
            <input
              aria-label="Return date"
              type="date"
              className="mt-1 w-full bg-transparent text-sm font-semibold text-[#172522] outline-none"
            />
          </label>
          <a
            href="#vehicles"
            className="flex min-h-[60px] items-center justify-center gap-3 bg-[#172522] px-7 text-sm font-bold text-white transition hover:bg-[#2d423b] sm:col-span-2 lg:col-span-1"
          >
            Find a ride <span aria-hidden="true" className="text-[#f5bf3e]">&rarr;</span>
          </a>
        </section>

        <section id="vehicles" className="scroll-mt-8 pb-12 pt-12">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
                Hand-picked for you
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
                Explore our vehicles
              </h2>
              <p className="mt-2 text-sm text-[#64716c]">
                Choose a ride that fits your journey.
              </p>
            </div>

            <a
              href="#vehicles"
              className="inline-flex w-fit items-center gap-2 border-b border-[#a35a1a] pb-1 text-sm font-bold text-[#71370e] transition hover:text-[#a35a1a]"
            >
              View all vehicles <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div className="mb-6 flex flex-wrap gap-2" aria-label="Vehicle categories">
            {["All vehicles", "Compact", "Family", "Vans", "With driver"].map(
              (category, index) => (
                <span
                  key={category}
                  className={`rounded-full border px-4 py-2 text-xs font-bold ${
                    index === 0
                      ? "border-[#172522] bg-[#172522] text-white"
                      : "border-[#d9d4c5] bg-[#fffdf9] text-[#54615d]"
                  }`}
                >
                  {category}
                </span>
              ),
            )}
          </div>

          {vehicles.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {vehicles.map((vehicle) => {
                const image = getVehicleImage(vehicle);

                return (
                  <article
                    key={vehicle.id}
                    className="group overflow-hidden rounded-2xl border border-[#e7e1d6] bg-white transition duration-200 hover:-translate-y-1 hover:border-[#d7b56d] hover:shadow-[0_16px_38px_rgba(23,37,34,0.10)]"
                  >
                    <div className="relative h-52 overflow-hidden bg-[#f1eee8]">
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        loading={image.src === "/vehicles/wagonr-black.jpg" ? "eager" : "lazy"}
                        sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-[#fffdf6] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#46544f]">
                        {vehicle.year} · {vehicle.colour}
                      </span>
                      <span
                        aria-label="Available"
                        className="absolute right-3 top-3 h-2.5 w-2.5 rounded-full bg-[#4d8b5e] ring-4 ring-white/80"
                      />
                    </div>

                    <div className="p-4">
                      <p className="text-lg font-black tracking-[-0.02em]">{vehicle.name}</p>
                      <p className="mt-1 text-xs font-medium text-[#748078]">{vehicle.type}</p>
                      <div className="mt-4 flex items-end justify-between border-t border-[#eeeae2] pt-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#87918b]">
                            Self-drive · {vehicle.includedDistance} km included
                          </p>
                          <p className="mt-1 text-base font-black text-[#172522]">
                            {vehicle.selfDrivePrice === 0
                              ? "Driver service"
                              : `${new Intl.NumberFormat("en-LK", {
                                  style: "currency",
                                  currency: "LKR",
                                  maximumFractionDigits: 0,
                                }).format(vehicle.selfDrivePrice)} / day`}
                          </p>
                        </div>
                        {settings.bookingsEnabled ? (
                          <Link
                            href={`/customer/booking?vehicleId=${vehicle.id}`}
                            aria-label={`Book ${vehicle.name}`}
                            className="grid size-10 place-items-center rounded-xl border border-[#d9d4c5] text-lg transition group-hover:border-[#172522] group-hover:bg-[#172522] group-hover:text-white"
                          >
                            &rarr;
                          </Link>
                        ) : (
                          <span className="text-xs font-semibold text-[#87918b]">
                            Booking paused
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d9d4c5] bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-bold">
                {vehicleLoadError ? "Vehicles could not be loaded" : "No vehicles available right now"}
              </h3>
              <p className="mt-2 text-sm text-[#64716c]">
                {vehicleLoadError ??
                  "Please check back soon for available rides."}
              </p>
            </div>
          )}
        </section>

        <footer className="mt-4 overflow-hidden rounded-3xl bg-[#172522] text-[#fffdf6]">
          <div className="grid gap-10 px-6 py-9 sm:px-9 lg:grid-cols-[1.4fr_0.8fr_0.8fr] lg:px-12 lg:py-11">
            <div>
              <Link
                href="/"
                aria-label="HR Cabs home"
                className="inline-flex items-center gap-3"
              >
                <span className="grid size-10 place-items-center rounded-xl border-2 border-[#f5bf3e] text-xs font-black tracking-[0.12em] text-[#f5bf3e]">
                  HR
                </span>
                <span className="text-lg font-black tracking-[0.08em]">CABS</span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-6 text-[#d4ddd8]">
                A fleet for every plan. Find a comfortable ride for your next
                journey with HR Cabs.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f5bf3e]">
                Explore
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#e5eae7]">
                <li>
                  <a className="transition hover:text-[#f5bf3e]" href="#vehicles">
                    Browse vehicles
                  </a>
                </li>
                <li>
                  <Link className="transition hover:text-[#f5bf3e]" href="/login">
                    My bookings
                  </Link>
                </li>
                <li>
                  <Link className="transition hover:text-[#f5bf3e]" href="/login">
                    My account
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#f5bf3e]">
                Need help?
              </h2>
              <p className="mt-4 text-sm leading-6 text-[#d4ddd8]">
                Questions about your ride? Get in touch with our support team.
              </p>
              {user ? (
                <Link
                  className="mt-3 inline-flex rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#f5bf3e] hover:text-[#f5bf3e]"
                  href={supportHref}
                >
                  Open support center
                </Link>
              ) : (
                <Link
                  className="mt-3 inline-flex rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#f5bf3e] hover:text-[#f5bf3e]"
                  href="/login"
                >
                  Sign in for support
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/15 px-6 py-4 text-xs text-[#c5d0ca] sm:flex-row sm:items-center sm:justify-between sm:px-9 lg:px-12">
            <p>&copy; {new Date().getFullYear()} HR Cabs. All rights reserved.</p>
            <p>Availability and pricing are based on our current fleet.</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
