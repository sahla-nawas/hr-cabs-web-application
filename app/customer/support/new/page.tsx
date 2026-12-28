
"use client";

import Link from "next/link";
import { useState } from "react";

export default function NewSupportTicketPage() {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Booking");
  const [bookingId, setBookingId] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);


 async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();

  setIsSubmitting(true);

  try {
    const response = await fetch("/api/support", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject,
        category,
        bookingId: bookingId.trim() || null,
        description,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Failed to submit support ticket.");
      return;
    }

    alert("Support ticket submitted successfully!");

    // Clear the form
    setSubject("");
    setCategory("Booking");
    setBookingId("");
    setDescription("");

  } catch (error) {
    console.error("Submission error:", error);
    alert("Unable to submit your ticket. Please try again.");

  } finally {
    setIsSubmitting(false);
  }
}


  return (
    <main className="min-h-screen bg-[#f6f8f7]">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          <Link href="/customer" className="text-xl font-bold text-[#172522]">
            HR CABS
          </Link>

          <Link
            href="/customer/support"
            className="text-sm font-medium text-slate-600 hover:text-[#172522]"
          >
            Back to Support
          </Link>

        </div>
      </header>

      {/* Form Section */}
      <section className="mx-auto max-w-3xl px-6 py-10">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Help Center
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#172522]">
            Create Support Ticket
          </h1>

          <p className="mt-2 text-slate-600">
            Tell us about your issue. Our team will assist you.
          </p>
        </div>

       <form
  onSubmit={handleSubmit}
  className="space-y-6 rounded-3xl bg-white p-6 shadow-sm"
>
          {/* Subject */}
          <div>
            <label className="text-sm font-medium text-slate-700">
              Subject
            </label>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter your issue"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-sm font-medium text-slate-700">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
            >
              <option>Booking</option>
              <option>Payment</option>
              <option>Vehicle</option>
              <option>Cancellation</option>
              <option>Account</option>
              <option>Other</option>
            </select>
          </div>

          {/* Booking ID */}
          <div>
            <label className="text-sm font-medium text-slate-700">
              Booking ID (Optional)
            </label>

            <input
              type="text"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="Enter your booking ID"
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-slate-700">
              Describe your issue
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how we can help you..."
              rows={6}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#172522]"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <Link
              href="/customer/support"
              className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

          <button
  type="submit"
  disabled={
    isSubmitting ||
    !subject.trim() ||
    !description.trim()
  }
  className="flex-1 rounded-xl bg-[#172522] px-5 py-3 text-sm font-semibold text-white hover:bg-[#263b36] disabled:cursor-not-allowed disabled:opacity-50"
>
  {isSubmitting ? "Submitting..." : "Submit Request"}
</button>
          </div>

        </form>
      </section>
    </main>
  );
}
