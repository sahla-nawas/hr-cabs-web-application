"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function DriverLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          portal: "DRIVER",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to sign in.");
        return;
      }

      router.replace("/driver");
      router.refresh();
    } catch (loginError) {
      console.error("Driver login error:", loginError);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] text-[#172522]">
      <div className="mx-auto grid min-h-screen max-w-6xl md:grid-cols-2">
        <section className="flex flex-col justify-between bg-[#f5bf3e] px-7 py-8 sm:px-12 md:px-14">
          <Link href="/" className="text-2xl font-black tracking-[0.12em]">
            HR CABS
          </Link>
          <div className="my-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#71370e]">
              Driver portal
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight sm:text-6xl">
              Ready to
              <br />
              drive?
            </h1>
            <p className="mt-5 max-w-md leading-7">
              Sign in to view your assigned trips, contact details, and trip
              updates.
            </p>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#71370e]">
            Your next trip starts here
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Driver account
            </p>
            <h2 className="mt-3 text-4xl font-black">Welcome back.</h2>
            <p className="mt-3 text-sm leading-6 text-[#64716c]">
              Use your approved driver account to continue.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="driver-email" className="mb-2 block text-sm font-semibold">
                  Email address
                </label>
                <input
                  id="driver-email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              <div>
                <label htmlFor="driver-password" className="mb-2 block text-sm font-semibold">
                  Password
                </label>
                <div className="flex h-12 border border-[#cfd2c8] bg-white focus-within:border-[#a35a1a]">
                  <input
                    id="driver-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="min-w-0 flex-1 px-4 text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="px-4 text-xs font-bold text-[#71370e]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="flex h-12 w-full items-center justify-between bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
              >
                <span>{isLoading ? "Signing in..." : "Sign in"}</span>
                <span aria-hidden="true" className="text-lg text-[#f5bf3e]">→</span>
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#68756e]">
              New driver at HR Cabs?{" "}
              <Link href="/driver/register" className="font-bold text-[#71370e] underline">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
