"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CancelBookingButton({
  bookingId,
}: {
  bookingId: number;
}) {
  const router = useRouter();
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");

  async function cancelBooking() {
    if (
      isCancelling ||
      !window.confirm(
        "Cancel this booking? Any demo payment will be marked cancelled. No refunds are processed by this demo app.",
      )
    ) {
      return;
    }

    setIsCancelling(true);
    setError("");

    try {
      const response = await fetch(
        `/api/customer/bookings/${bookingId}/cancel`,
        { method: "POST" },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to cancel this booking.");
        return;
      }

      router.refresh();
    } catch (requestError) {
      console.error("Cancel booking request failed:", requestError);
      setError("Unable to cancel this booking right now. Please try again.");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={cancelBooking}
        disabled={isCancelling}
        className="inline-flex rounded-lg border border-red-300 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
      >
        {isCancelling ? "Cancelling..." : "Cancel booking"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
