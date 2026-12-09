"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setIsError(false);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          portal: "CUSTOMER",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setIsError(true);
        setMessage(data.message || "Login failed.");
        return;
      }

      const sessionResponse = await fetch("/api/auth/me");
      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData.session?.role) {
        setIsError(true);
        setMessage("Login successful, but unable to identify your account role.");
        return;
      }

      const role = sessionData.session.role;

      if (role !== "CUSTOMER") {
        await fetch("/api/auth/logout", { method: "POST" });
        setIsError(true);
        setMessage("Access denied. This login is for customers only.");
        return;
      }

      router.push("/customer");
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-full flex-1 bg-[#fffdf6] text-[#172522]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[1.05fr_0.95fr]">
        <section className="flex min-h-[176px] flex-col bg-[#f5bf3e] px-6 py-4 sm:px-10 md:min-h-screen md:px-14 md:py-7">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex shrink-0 items-center gap-3" aria-label="HR Cabs home">
              <span className="grid size-12 place-items-center border-2 border-[#172522] text-base font-black tracking-[0.12em] sm:size-14 sm:text-lg">HR</span>
              <span className="text-2xl font-black tracking-[0.08em] sm:text-3xl">CABS</span>
            </Link>
            <span className="hidden border border-[#172522]/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] md:inline-block">
              Your next trip starts here
            </span>
          </div>

          <div className="mt-5 max-w-[520px] md:mt-8">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#56360b]">Cars / Vans / Driver service</p>
            <h2 className="text-3xl font-black leading-[0.95] md:text-6xl lg:text-7xl">
              Where to<br />
              <span className="text-[#71370e]">next?</span>
            </h2>
            <p className="mt-5 hidden max-w-[360px] text-sm font-medium leading-6 text-[#3f3217] md:block md:text-base">
              Sign in and get back to planning your next ride with HR Cabs.
            </p>
          </div>

          <div className="relative mt-8 hidden h-[300px] w-full max-w-[520px] overflow-hidden border-[5px] border-[#fff9e7] md:mt-10 md:block md:h-[250px] lg:h-[300px]">
            <Image
              src="/vehicles/parking-row-pexels.jpg"
              alt="A row of cars parked in an urban lot"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 520px"
              className="object-cover object-[center_60%]"
            />
          </div>

          <div className="mt-auto hidden flex-wrap items-end justify-between gap-4 border-t border-[#172522]/30 pt-4 md:flex">
            <p className="text-xs font-semibold uppercase tracking-[0.12em]">A fleet for every plan</p>
            <span className="text-xs font-bold">HR CABS / 02</span>
          </div>
        </section>

        <section className="flex flex-1 flex-col justify-center bg-[#fffdf6] px-6 py-5 sm:px-10 md:px-12 md:py-12 lg:px-20">
          <div className="mx-auto w-full max-w-[390px]">
            <div className="mb-5 md:mb-9">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a4a16]">Customer account</p>
              <h1 className="text-3xl font-black leading-tight md:text-5xl">
                Welcome<br />back.
              </h1>
              <p className="mt-2 text-sm leading-6 text-[#64716c] md:mt-3 md:text-base">
                Sign in to continue with HR Cabs.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 md:space-y-5">
              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-semibold text-[#273832] md:mb-2">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-11 w-full border border-[#cfd2c8] bg-white px-4 text-sm text-[#172522] outline-none transition placeholder:text-[#9aa49e] focus:border-[#a35a1a] focus:ring-2 focus:ring-[#a35a1a]/15 md:h-12"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-semibold text-[#273832] md:mb-2">Password</label>
                <div className="flex h-11 border border-[#cfd2c8] bg-white focus-within:border-[#a35a1a] focus-within:ring-2 focus-within:ring-[#a35a1a]/15 md:h-12">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="min-w-0 flex-1 bg-transparent px-4 text-sm text-[#172522] outline-none placeholder:text-[#9aa49e]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="px-4 text-xs font-bold text-[#71370e] transition hover:text-[#a35a1a] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#71370e]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-between bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a35a1a] disabled:cursor-wait disabled:opacity-65 md:h-[54px]"
              >
                <span>{loading ? "Signing you in..." : "Sign in"}</span>
                <span aria-hidden="true" className="text-lg text-[#f5bf3e] transition-transform group-hover:translate-x-1">&rarr;</span>
              </button>
            </form>

            <p className="mt-4 text-right text-sm">
              <Link href="/forgot-password" className="font-bold text-[#71370e] underline">
                Forgot password?
              </Link>
            </p>

            {message && (
              <p
                role={isError ? "alert" : "status"}
                className={`mt-4 border px-4 py-3 text-sm leading-5 ${isError ? "border-[#e6c4b8] bg-[#fff7f3] text-[#9b4026]" : "border-[#c6ded1] bg-[#f3faf5] text-[#286342]"}`}
              >
                {message}
              </p>
            )}

            <p className="mt-4 text-center text-sm text-[#68756e] md:mt-6">
              New to HR Cabs?{" "}
              <Link href="/register" className="font-bold text-[#71370e] underline decoration-[#d7a04a] underline-offset-4 transition hover:text-[#a35a1a]">
                Create an account
              </Link>
            </p>

            <p className="mt-4 text-center text-sm text-[#68756e]">
              Operations Manager?{" "}
              <Link
                href="/operations/login"
                className="font-bold text-[#71370e] underline decoration-[#d7a04a] underline-offset-4 transition hover:text-[#a35a1a]"
              >
                Staff sign in
              </Link>
            </p>

            <p className="mt-4 text-center text-sm text-[#68756e]">
              Driver?{" "}
              <Link
                href="/driver/login"
                className="font-bold text-[#71370e] underline decoration-[#d7a04a] underline-offset-4 transition hover:text-[#a35a1a]"
              >
                Driver sign in
              </Link>
            </p>

            <p className="mt-10 hidden border-t border-[#e7e9e3] pt-4 text-center text-[11px] leading-5 text-[#87918b] md:block">
              By signing in, you agree to use HR Cabs in accordance with our booking terms.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}