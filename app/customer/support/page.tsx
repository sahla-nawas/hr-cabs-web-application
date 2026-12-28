
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SupportTicket = {
  id: number;
  subject: string;
  category: string;
  bookingId: number | null;
  description: string;
  status: string;
  createdAt: string;
};

export default function SupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch("/api/support");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load support tickets.");
        }

        setTickets(data.tickets || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchTickets();
  }, []);

  const totalTickets = tickets.length;
  const pendingTickets = tickets.filter(
    (ticket) => ticket.status === "Pending"
  ).length;
  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;
  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  function getStatusStyle(status: string) {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "In Progress":
        return "bg-blue-100 text-blue-800";
      case "Resolved":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <main className="min-h-screen bg-[#fffdf6] text-[#172522]">

      {/* Header */}
      <header className="border-b border-[#e7e9e3] bg-[#fffdf6]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/customer"
            className="text-xl font-black tracking-[0.08em] text-[#172522]"
          >
            HR CABS
          </Link>

          <Link
            href="/customer"
            className="text-sm font-semibold text-[#64716c] transition hover:text-[#8a4a16]"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-6 py-10">

        {/* Heading */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
            Help Center
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#172522] sm:text-4xl">
            Customer Support
          </h1>

          <p className="mt-2 text-sm text-[#64716c]">
            We're here to help you with your bookings and rental experience.
          </p>
        </div>

        {/* Contact Support */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-[#172522] p-8 text-[#fffdf6] sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-black tracking-[-0.02em]">
              Need assistance?
            </h2>

            <p className="mt-2 text-sm text-[#d4ddd8]">
              Submit a support request and our team will assist you.
            </p>
          </div>

          <Link
            href="/customer/support/new"
            className="inline-flex items-center justify-center rounded-xl bg-[#f5bf3e] px-5 py-3 text-sm font-bold text-[#172522] transition hover:bg-[#ffd15c]"
          >
            + Create New Ticket
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Total Tickets", value: totalTickets },
            { title: "Pending", value: pendingTickets },
            { title: "In Progress", value: inProgressTickets },
            { title: "Resolved", value: resolvedTickets },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#e7e1d6] bg-white p-6"
            >
              <p className="text-sm font-medium text-[#748078]">
                {item.title}
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-[-0.03em] text-[#172522]">
                {isLoading ? "..." : item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Support Requests */}
        <div className="mt-8 rounded-2xl border border-[#e7e1d6] bg-white p-6">
          <div>
            <h2 className="text-xl font-black tracking-[-0.02em] text-[#172522]">
              My Support Requests
            </h2>

            <p className="mt-1 text-sm text-[#64716c]">
              Track and manage your support requests.
            </p>
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="py-16 text-center text-sm text-[#64716c]">
              Loading your support requests...
            </div>
          )}

          {/* Error */}
          {!isLoading && error && (
            <div className="py-12 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <p className="mt-2 text-sm text-[#64716c]">
                Please refresh the page and try again.
              </p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && tickets.length === 0 && (
            <div className="py-16 text-center">
              <h3 className="text-lg font-bold tracking-[-0.02em] text-[#172522]">
                No support requests yet
              </h3>

              <p className="mt-2 text-sm text-[#64716c]">
                You haven't submitted any support tickets.
              </p>

              <p className="mt-1 text-sm text-[#64716c]">
                Create a ticket whenever you need assistance.
              </p>
            </div>
          )}

          {/* Ticket List */}
          {!isLoading && !error && tickets.length > 0 && (
            <div className="mt-6 space-y-4">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl border border-[#e7e9e3] p-5 transition hover:border-[#d4ddd8]"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8a4a16]">
                        Ticket #{ticket.id}
                      </p>

                      <h3 className="mt-2 text-lg font-bold text-[#172522]">
                        {ticket.subject}
                      </h3>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(ticket.status)}`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#64716c]">
                    <p>
                      Category: <span className="font-semibold text-[#172522]">{ticket.category}</span>
                    </p>

                    <p>
                      Booking ID: <span className="font-semibold text-[#172522]">{ticket.bookingId ?? "Not provided"}</span>
                    </p>

                    <p>
                      Date: <span className="font-semibold text-[#172522]">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#e7e9e3] pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#748078]">
                      Description
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#64716c]">
                      {ticket.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>
    </main>
  );
}
