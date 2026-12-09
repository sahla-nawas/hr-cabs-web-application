"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  bookingId: number;
};

function getLocationError(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) {
    return "Location permission was denied. Allow location access in your browser settings to share GPS.";
  }
  if (error.code === error.POSITION_UNAVAILABLE) {
    return "Your device could not determine its location. Check GPS and try again.";
  }
  return "Location timed out. Keep GPS enabled and try again.";
}

export default function DriverLocationSharing({ bookingId }: Props) {
  const watchId = useRef<number | null>(null);
  const lastSentAt = useRef(0);
  const sending = useRef(false);
  const [sharing, setSharing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState("");
  const [message, setMessage] = useState("");
  const statusText =
    message ||
    (sharing
      ? lastUpdate
        ? `Sharing location. Last update: ${lastUpdate}`
        : "Waiting for the first GPS location..."
      : lastUpdate
        ? `Sharing stopped. Last update: ${lastUpdate}`
        : "Location is not being shared.");

  function stopSharing() {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setSharing(false);
  }

  useEffect(
    () => () => {
      if (watchId.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    },
    [],
  );

  function startSharing() {
    if (!navigator.geolocation) {
      setMessage("This browser does not support GPS location sharing.");
      return;
    }
    if (watchId.current !== null) return;

    setMessage("");
    setSharing(true);
    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const now = Date.now();
        if (sending.current || now - lastSentAt.current < 10000) return;

        sending.current = true;
        lastSentAt.current = now;
        void fetch(`/api/driver/bookings/${bookingId}/location`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          }),
        })
          .then(async (response) => {
            const data = (await response.json()) as { message?: string };
            if (!response.ok) {
              if ([401, 403, 404, 409].includes(response.status)) {
                stopSharing();
              }
              throw new Error(data.message || "Unable to share GPS location.");
            }
            setLastUpdate(new Date().toLocaleTimeString());
            setMessage("");
          })
          .catch((error: unknown) => {
            setMessage(
              error instanceof Error
                ? error.message
                : "Unable to share GPS location.",
            );
          })
          .finally(() => {
            sending.current = false;
          });
      },
      (error) => {
        setMessage(getLocationError(error));
        stopSharing();
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  }

  return (
    <section className="mt-5 border-t border-[#eee7d8] pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-bold">GPS location sharing</h4>
          <p className="mt-1 text-sm text-[#786f5e]">
            Share only while this trip is in progress. The customer can see
            your location, and Google Maps uses it with the drop-off address to
            estimate the route. Your last position is removed when the ride is
            completed.
          </p>
        </div>
        {sharing ? (
          <button
            type="button"
            onClick={stopSharing}
            className="border border-red-300 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
          >
            Stop sharing
          </button>
        ) : (
          <button
            type="button"
            onClick={startSharing}
            className="bg-[#10291f] px-4 py-2 text-sm font-bold text-white hover:bg-[#244836]"
          >
            Start sharing location
          </button>
        )}
      </div>
      <p className="mt-3 text-sm" role={message ? "alert" : "status"}>
        {statusText}
      </p>
      <p className="mt-2 text-xs text-[#8b6a35]">
        GPS requires location permission and a secure HTTPS connection (localhost
        is supported for development).
      </p>
    </section>
  );
}
