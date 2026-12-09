"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function OperationsLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsLoading(true);

    try {
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "OPERATIONS" }),
      });
      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        setMessage(loginData.message || "Unable to sign in.");
        return;
      }

      const sessionResponse = await fetch("/api/auth/me");
      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData.session?.role) {
        await fetch("/api/auth/logout", { method: "POST" });
        setMessage("Unable to verify this account.");
        return;
      }

      if (sessionData.session.role !== "OPERATIONS") {
        await fetch("/api/auth/logout", { method: "POST" });
        setMessage("Access denied. This login is for Operations Managers only.");
        return;
      }

      router.push("/operations");
      router.refresh();
    } catch (error) {
      console.error("Operations login error:", error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffdf6] px-6 py-10 text-[#172522]">
      <section className="w-full max-w-md rounded-3xl border border-[#e7e1d6] bg-white p-8 shadow-sm sm:p-10">
        <Link href="/" className="text-xl font-black tracking-[0.08em]">
          HR CABS
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
          Staff portal
        </p>
        <h1 className="mt-3 text-3xl font-black">Operations Manager sign in</h1>
        <p className="mt-2 text-sm leading-6 text-[#64716c]">
          Sign in with an Operations Manager account to review and assign bookings.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="operations-email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              id="operations-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a]"
            />
          </div>

          <div>
            <label htmlFor="operations-password" className="mb-2 block text-sm font-semibold">
              Password
            </label>
            <input
              id="operations-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a]"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-12 w-full bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign in to Operations"}
          </button>
        </form>

        {message && (
          <p role="alert" className="mt-5 border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm">
          <Link href="/login" className="font-bold text-[#71370e] underline">
            Back to customer login
          </Link>
        </p>
        <p className="mt-4 text-center text-sm">
          New Operations Manager?{" "}
          <Link
            href="/operations/register"
            className="font-bold text-[#71370e] underline"
          >
            Register here
          </Link>
        </p>
      </section>
    </main>
  );
}
