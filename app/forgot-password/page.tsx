"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to process the request.");
        return;
      }

      setMessage(data.message);
    } catch (requestError) {
      console.error("Forgot password request failed:", requestError);
      setError("Unable to process the request right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffdf6] px-6 py-10 text-[#172522]">
      <section className="w-full max-w-md rounded-3xl border border-[#e7e1d6] bg-white p-8 shadow-sm sm:p-10">
        <Link href="/" className="text-xl font-black tracking-[0.08em]">
          HR CABS
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
          Account recovery
        </p>
        <h1 className="mt-3 text-3xl font-black">Forgot your password?</h1>
        <p className="mt-2 text-sm leading-6 text-[#64716c]">
          Enter the email address for your account and we’ll send a reset link if it exists.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="reset-email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a]"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
          >
            {isSubmitting ? "Sending..." : "Send reset link"}
          </button>
        </form>

        {message && (
          <p role="status" className="mt-5 border border-[#c6ded1] bg-[#f3faf5] px-4 py-3 text-sm text-[#286342]">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-5 border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
            {error}
          </p>
        )}

        <p className="mt-7 text-center text-sm">
          <Link href="/login" className="font-bold text-[#71370e] underline">
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
