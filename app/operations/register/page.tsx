"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type RegistrationResponse = {
  message?: string;
};

export default function OperationsRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/operations-auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = (await response.json()) as RegistrationResponse;

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setSuccess(
        data.message ||
          "Registration submitted. You can sign in after Admin approval."
      );
      setFullName("");
      setEmail("");
      setPassword("");
    } catch (requestError) {
      console.error("Operations Manager registration error:", requestError);
      setError("Something went wrong. Please try again.");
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
        <h1 className="mt-3 text-3xl font-black">Operations Manager registration</h1>
        <p className="mt-2 text-sm leading-6 text-[#64716c]">
          Your account will remain pending until an Admin reviews and approves
          your registration.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="operations-register-name" className="mb-2 block text-sm font-semibold">
              Full name
            </label>
            <input
              id="operations-register-name"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a]"
            />
          </div>

          <div>
            <label htmlFor="operations-register-email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              id="operations-register-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-12 w-full border border-[#cfd2c8] px-4 text-sm outline-none focus:border-[#a35a1a]"
            />
          </div>

          <div>
            <label htmlFor="operations-register-password" className="mb-2 block text-sm font-semibold">
              Password
            </label>
            <input
              id="operations-register-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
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
            {isLoading ? "Submitting..." : "Submit registration"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-5 border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="mt-5 border border-[#c6ded1] bg-[#f3faf5] px-4 py-3 text-sm text-[#286342]">
            {success}{" "}
            <Link href="/operations/login" className="font-bold underline">
              Sign in
            </Link>
          </p>
        )}

        <p className="mt-7 text-center text-sm">
          Already registered?{" "}
          <Link href="/operations/login" className="font-bold text-[#71370e] underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
