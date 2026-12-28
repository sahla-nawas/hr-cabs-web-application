"use client";

import { FormEvent, useState } from "react";

type Profile = {
  name: string;
  email: string;
};

export default function ProfileForm({ initialProfile }: { initialProfile: Profile }) {
  const [name, setName] = useState(initialProfile.name);
  const [email, setEmail] = useState(initialProfile.email);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/customer/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to update your profile.");
        return;
      }

      setName(data.user.name);
      setEmail(data.user.email);
      setMessage("Your profile has been updated.");
    } catch (submitError) {
      console.error("Update customer profile error:", submitError);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <label className="block">
        <span className="text-sm font-semibold">Full name</span>
        <input
          type="text"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className="mt-2 h-12 w-full rounded-lg border border-[#d8ddd5] px-4 text-sm outline-none focus:border-[#a35a1a]"
        />
      </label>

      <label className="block">
        <span className="text-sm font-semibold">Email address</span>
        <input
          type="email"
          autoComplete="email"
          maxLength={191}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          className="mt-2 h-12 w-full rounded-lg border border-[#d8ddd5] px-4 text-sm outline-none focus:border-[#a35a1a]"
        />
        <span className="mt-2 block text-xs text-[#748078]">
          This email is used to sign in to your account.
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving || !name.trim() || !email.trim()}
        className="rounded-xl bg-[#172522] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2d423b] disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save profile"}
      </button>
    </form>
  );
}
