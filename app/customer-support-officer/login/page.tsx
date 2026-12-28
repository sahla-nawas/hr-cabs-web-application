
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerSupportLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, portal: "CUSTOMER_SUPPORT" }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed.");
        return;
      }

      const sessionResponse = await fetch("/api/auth/me");
      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData.session?.role) {
        setMessage("Unable to identify your account role.");
        return;
      }

      if (sessionData.session.role !== "CUSTOMER_SUPPORT") {
        await fetch("/api/auth/logout", { method: "POST" });
        setMessage("Access denied. This login is for Customer Support Officers only.");
        return;
      }

      router.push("/customer-support-officer");
      router.refresh();

    } catch (error) {
      console.error("Support login error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] text-[#172522]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[1.05fr_0.95fr]">

        {/* Left Panel */}
        <section className="flex flex-col bg-[#f5bf3e] px-6 py-7 sm:px-10 md:px-14">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-12 place-items-center border-2 border-[#172522] font-black">
              HR
            </span>
            <span className="text-3xl font-black tracking-wider">CABS</span>
          </Link>

          <div className="mt-16 max-w-lg">
            <p className="text-xs font-bold uppercase tracking-widest text-[#56360b]">
              Customer Service Team
            </p>

            <h1 className="mt-5 text-5xl font-black leading-tight md:text-7xl">
              We&apos;re here
              <br />
              <span className="text-[#71370e]">to help.</span>
            </h1>

            <p className="mt-5 text-base leading-7 text-[#3f3217]">
              Manage customer enquiries, support requests and service issues
              through the HR Cabs support portal.
            </p>
          </div>

          <div className="relative mt-12 hidden h-[280px] max-w-lg overflow-hidden border-[5px] border-[#fff9e7] md:block">
            <Image
              src="/vehicles/parking-row-pexels.jpg"
              alt="HR Cabs vehicle fleet"
              fill
              sizes="520px"
              className="object-cover"
            />
          </div>
        </section>

        {/* Login Panel */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-10 md:px-16">
          <div className="w-full max-w-[390px]">

            <p className="text-xs font-bold uppercase tracking-widest text-[#8a4a16]">
              Staff Portal
            </p>

            <h2 className="mt-4 text-4xl font-black">
              Support Officer
              <br />
              Login.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#64716c]">
              Sign in to manage customer support requests.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="Enter your staff email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold">
                  Password
                </label>

                <div className="flex h-12 border border-[#cfd2c8] bg-white">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-4 text-xs font-bold text-[#71370e]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-14 w-full items-center justify-between bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
              >
                <span>{loading ? "Signing in..." : "Sign in"}</span>
                <span className="text-xl text-[#f5bf3e]">→</span>
              </button>

            </form>

            <p className="mt-4 text-right text-sm">
              <Link href="/forgot-password" className="font-bold text-[#71370e] underline">
                Forgot password?
              </Link>
            </p>

            {message && (
              <p className="mt-5 border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm leading-5 text-[#9b4026]">
                {message}
              </p>
            )}

            <p className="mt-8 text-center text-xs text-[#87918b]">
              Authorized HR Cabs Customer Support Officers only.
            </p>

            <p className="mt-5 text-center text-sm text-[#64716c]">
              Need a Support Officer account?{" "}
              <Link
                href="/customer-support-officer/register"
                className="font-bold text-[#8a4a16] underline"
              >
                Register here
              </Link>
            </p>

            <p className="mt-4 text-center text-sm">
              <Link href="/login" className="font-bold text-[#71370e] underline">
                Back to main login
              </Link>
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}
