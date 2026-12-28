"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LogoutButton from "@/app/components/LogoutButton";

type Ticket = {
  id: number;
  subject: string;
  category: string;
  bookingId: number | null;
  description: string;
  status: "Pending" | "In Progress" | "Resolved";
  createdAt: string;
  user: { id: number; name: string; email: string };
};

export default function CustomerSupportOfficerPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTickets() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/customer-support-officer/tickets");
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load tickets.");
      setTickets(data.tickets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function updateStatus(ticketId: number, status: Ticket["status"]) {
    try {
      const response = await fetch("/api/customer-support-officer/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update ticket.");
      await loadTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update ticket.");
    }
  }

  const pending = tickets.filter((ticket) => ticket.status === "Pending").length;
  const inProgress = tickets.filter((ticket) => ticket.status === "In Progress").length;
  const resolved = tickets.filter((ticket) => ticket.status === "Resolved").length;

  return (
    <main className="min-h-screen bg-[#fffdf6] px-6 py-10 text-[#172522]">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[#e7e1d6] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a4a16]">
              Support Officer Portal
            </p>
            <h1 className="mt-2 text-3xl font-black">Customer Support Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm font-bold text-[#71370e] underline">
              Home
            </Link>
            <LogoutButton
              destination="/customer-support-officer/login"
              className="text-sm font-bold text-[#71370e] underline disabled:opacity-60"
            />
          </div>
        </header>

        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {[["Total", tickets.length], ["Pending", pending], ["In Progress", inProgress], ["Resolved", resolved]].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-[#e7e1d6] bg-white p-5">
              <p className="text-sm text-[#64716c]">{label}</p>
              <p className="mt-2 text-3xl font-black">{loading ? "..." : value}</p>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="mt-8 space-y-4">
          {!loading && tickets.length === 0 && (
            <p className="rounded-2xl border border-[#e7e1d6] bg-white p-8 text-center text-[#64716c]">
              No support tickets found.
            </p>
          )}

          {tickets.map((ticket) => (
            <article key={ticket.id} className="rounded-2xl border border-[#e7e1d6] bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <p className="text-xs font-bold uppercase text-[#8a4a16]">Ticket #{ticket.id}</p>
                  <h2 className="mt-2 text-xl font-black">{ticket.subject}</h2>
                  <p className="mt-1 text-sm text-[#64716c]">
                    {ticket.user.name} ({ticket.user.email})
                  </p>
                </div>
                <select
                  value={ticket.status}
                  onChange={(event) => updateStatus(ticket.id, event.target.value as Ticket["status"])}
                  className="h-11 rounded-xl border border-[#d8ddd5] bg-white px-3 text-sm font-bold"
                  aria-label={`Status for ticket ${ticket.id}`}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                </select>
              </div>
              <div className="mt-4 text-sm text-[#64716c]">
                <p><span className="font-bold text-[#172522]">Category:</span> {ticket.category}</p>
                <p className="mt-1"><span className="font-bold text-[#172522]">Booking:</span> {ticket.bookingId ?? "Not provided"}</p>
                <p className="mt-3 whitespace-pre-wrap">{ticket.description}</p>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
