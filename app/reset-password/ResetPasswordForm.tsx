"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to reset the password.");
        return;
      }

      setMessage(data.message);
      setIsComplete(true);
      setPassword("");
      setConfirmPassword("");
    } catch (requestError) {
      console.error("Password reset failed:", requestError);
      setError("Unable to reset the password right now. Please try again.");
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
        <h1 className="mt-3 text-3xl font-black">Choose a new password</h1>
        <p className="mt-2 text-sm leading-6 text-[#64716c]">
          Use at least 8 characters. Your reset link can only be used once and expires after 30 minutes.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="new-password" className="mb-2 block text-sm font-semibold">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={isComplete}
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a] disabled:bg-[#f4f4f0]"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              disabled={isComplete}
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a] disabled:bg-[#f4f4f0]"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || isComplete || !token}
            className="h-12 w-full bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Updating..." : "Reset password"}
          </button>
        </form>

        {!token && (
          <p role="alert" className="mt-5 border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
            This reset link is missing or invalid. Request a new one to continue.
          </p>
        )}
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
