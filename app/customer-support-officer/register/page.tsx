
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerSupportRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/customer-support-officer/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      alert(data.message);

      router.push("/customer-support-officer/login");
    } catch (error) {
      console.error("Registration error:", error);
      setError("Unable to register. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffdf6] px-6 py-10 text-[#172522]">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <Link
            href="/customer-support-officer/register"
            className="text-2xl font-black tracking-[0.08em]"
          >
            HR CABS
          </Link>

          <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#8a4a16]">
            Customer Support Officer Portal
          </p>

          <h1 className="mt-3 text-3xl font-black">
            Create an Account
          </h1>

          <p className="mt-2 text-sm text-[#64716c]">
            Register to join our customer support team.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#e7e1d6] bg-white p-7 shadow-sm"
        >

          <div>
            <label className="text-sm font-semibold">
              Full Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              className="mt-2 w-full rounded-xl border border-[#e7e9e3] px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="mt-2 w-full rounded-xl border border-[#e7e9e3] px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              required
              className="mt-2 w-full rounded-xl border border-[#e7e9e3] px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          <div>
            <label className="text-sm font-semibold">
              Confirm Password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              minLength={8}
              required
              className="mt-2 w-full rounded-xl border border-[#e7e9e3] px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#172522] px-5 py-3 font-bold text-white transition hover:bg-[#263b36] disabled:opacity-50"
          >
            {isSubmitting ? "Registering..." : "Register"}
          </button>

          <p className="text-center text-sm text-[#64716c]">
            Already registered?{" "}
            <Link
              href="/customer-support-officer/login"
              className="font-bold text-[#8a4a16] hover:underline"
            >
              Login
            </Link>
          </p>

        </form>

        <p className="mt-5 text-center text-xs text-[#748078]">
          Your account requires Admin approval before you can log in.
        </p>

      </div>
    </main>
  );
}
