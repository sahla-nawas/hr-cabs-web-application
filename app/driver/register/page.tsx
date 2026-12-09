"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type RegistrationResponse = {
  message?: string;
};

export default function DriverRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          password,
          requestedRole: "DRIVER",
        }),
      });
      const data = (await response.json()) as RegistrationResponse;

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setSuccess(
        data.message ||
          "Registration submitted. An Admin must approve your account before sign-in."
      );
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");
    } catch (registrationError) {
      console.error("Driver registration error:", registrationError);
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
              Join our driver network
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight sm:text-6xl">
              Drive
              <br />
              with us.
            </h1>
            <p className="mt-5 max-w-md leading-7">
              Submit your details to request an HR Cabs driver account. An
              administrator must approve your account before you can sign in.
            </p>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#71370e]">
            HR Cabs Driver Portal
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Driver registration
            </p>
            <h2 className="mt-3 text-4xl font-black">Create your account.</h2>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              <div>
                <label htmlFor="driver-name" className="mb-2 block text-sm font-semibold">
                  Full name
                </label>
                <input
                  id="driver-name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              <div>
                <label htmlFor="driver-register-email" className="mb-2 block text-sm font-semibold">
                  Email address
                </label>
                <input
                  id="driver-register-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              <div>
                <label htmlFor="driver-phone" className="mb-2 block text-sm font-semibold">
                  Phone number <span className="font-normal text-[#64716c]">(optional)</span>
                </label>
                <input
                  id="driver-phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={32}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              <div>
                <label htmlFor="driver-register-password" className="mb-2 block text-sm font-semibold">
                  Password
                </label>
                <div className="flex h-12 border border-[#cfd2c8] bg-white focus-within:border-[#a35a1a]">
                  <input
                    id="driver-register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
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
                <p className="mt-1 text-xs text-[#64716c]">At least 8 characters</p>
              </div>

              <div>
                <label htmlFor="driver-confirm-password" className="mb-2 block text-sm font-semibold">
                  Confirm password
                </label>
                <input
                  id="driver-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  className="h-12 w-full border border-[#cfd2c8] bg-white px-4 text-sm outline-none focus:border-[#a35a1a]"
                />
              </div>

              {error && (
                <p role="alert" className="border border-[#e6c4b8] bg-[#fff7f3] px-4 py-3 text-sm text-[#9b4026]">
                  {error}
                </p>
              )}
              {success && (
                <p role="status" className="border border-[#c6ded1] bg-[#f3faf5] px-4 py-3 text-sm text-[#286342]">
                  {success}
                  <Link href="/driver/login" className="mt-2 block font-bold underline">
                    Go to Driver Login
                  </Link>
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading || Boolean(success)}
                className="flex h-12 w-full items-center justify-between bg-[#172522] px-5 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
              >
                <span>{isLoading ? "Submitting..." : "Submit registration"}</span>
                <span aria-hidden="true" className="text-lg text-[#f5bf3e]">→</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#68756e]">
              Already have a driver account?{" "}
              <Link href="/driver/login" className="font-bold text-[#71370e] underline">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
