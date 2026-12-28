"use client";

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useEffect, useRef, useState } from "react";

type TrackingLocation = {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  updatedAt: string;
};

type TrackingRoute = {
  etaSeconds: number;
  distanceMeters: number;
  encodedPolyline: string;
  calculatedAt: string;
};

type TrackingResponse = {
  isTracking: boolean;
  location: TrackingLocation | null;
  route: TrackingRoute | null;
  message: string | null;
};

type MapsLibraries = {
  Map: typeof google.maps.Map;
  Marker: typeof google.maps.Marker;
  Polyline: typeof google.maps.Polyline;
  SymbolPath: typeof google.maps.SymbolPath;
  LatLngBounds: typeof google.maps.LatLngBounds;
  decodePath: (encodedPath: string) => google.maps.LatLng[];
};

let mapsLibrariesPromise: Promise<MapsLibraries> | null = null;
let mapsApiKeyInUse: string | null = null;

function loadGoogleMaps(apiKey: string) {
  if (!mapsLibrariesPromise) {
    mapsApiKeyInUse = apiKey;
    setOptions({ key: apiKey, v: "weekly" });
    mapsLibrariesPromise = Promise.all([
      importLibrary("maps"),
      importLibrary("geometry"),
      importLibrary("marker"),
      importLibrary("core"),
    ]).then(([mapsLibrary, geometryLibrary, markerLibrary, coreLibrary]) => ({
      Map: mapsLibrary.Map,
      Marker: markerLibrary.Marker,
      Polyline: mapsLibrary.Polyline,
      SymbolPath: coreLibrary.SymbolPath,
      LatLngBounds: coreLibrary.LatLngBounds,
      decodePath: geometryLibrary.encoding.decodePath,
    }));
  } else if (mapsApiKeyInUse !== apiKey) {
    return Promise.reject(
      new Error("Google Maps was already initialized with another API key."),
    );
  }

  return mapsLibrariesPromise;
}

export default function GoogleRideTracking({
  bookingId,
  dropoffLocation,
  mapsApiKey,
}: {
  bookingId: number;
  dropoffLocation: string;
  mapsApiKey: string;
}) {
  const mapElement = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const driverMarker = useRef<google.maps.Marker | null>(null);
  const destinationMarker = useRef<google.maps.Marker | null>(null);
  const routeLine = useRef<google.maps.Polyline | null>(null);
  const [tracking, setTracking] = useState<TrackingResponse | null>(null);
  const [requestError, setRequestError] = useState("");
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    async function refreshTracking() {
      try {
        const response = await fetch(
          `/api/customer/bookings/${bookingId}/tracking`,
          { cache: "no-store" },
        );
        const data = (await response.json()) as TrackingResponse & {
          message?: string;
        };
        if (!response.ok) {
          throw new Error(data.message || "Unable to load GPS updates.");
        }
        if (active) {
          setTracking(data);
          setRequestError("");
        }
      } catch (error) {
        if (active) {
          setRequestError(
            error instanceof Error
              ? error.message
              : "Unable to load GPS updates.",
          );
        }
      } finally {
        if (active) {
          timeoutId = setTimeout(() => void refreshTracking(), 20000);
        }
      }
    }

    void refreshTracking();
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [bookingId]);

  useEffect(() => {
    if (!mapsApiKey || !tracking?.location || !mapElement.current) return;

    let active = true;
    void loadGoogleMaps(mapsApiKey)
      .then(({ Map, Marker, Polyline, SymbolPath, LatLngBounds, decodePath }) => {
        if (!active || !mapElement.current || !tracking.location) return;

        const position = {
          lat: tracking.location.latitude,
          lng: tracking.location.longitude,
        };
        if (!map.current) {
          map.current = new Map(mapElement.current, {
            center: position,
            zoom: 15,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
          });
        }

        if (!driverMarker.current) {
          driverMarker.current = new Marker({
            map: map.current,
            position,
            title: "Current driver location",
            icon: {
              path: SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#176b3a",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });
        } else {
          driverMarker.current.setPosition(position);
        }

        const path = tracking.route
          ? decodePath(tracking.route.encodedPolyline)
          : [];
        if (path.length > 1) {
          if (!routeLine.current) {
            routeLine.current = new Polyline({
              map: map.current,
              strokeColor: "#176b3a",
              strokeOpacity: 0.85,
              strokeWeight: 5,
            });
          }
          routeLine.current.setPath(path);
          const destination = path[path.length - 1];
          if (!destinationMarker.current) {
            destinationMarker.current = new Marker({
              map: map.current,
              position: destination,
              title: "Drop-off location",
            });
          } else {
            destinationMarker.current.setPosition(destination);
          }

          const bounds = new LatLngBounds();
          path.forEach((point) => bounds.extend(point));
          bounds.extend(position);
          map.current.fitBounds(bounds);
        } else {
          routeLine.current?.setMap(null);
          destinationMarker.current?.setMap(null);
          map.current.setCenter(position);
          map.current.setZoom(15);
        }
        setMapError("");
      })
      .catch((error: unknown) => {
        if (active) {
          setMapError(
            error instanceof Error
              ? error.message
              : "Google Maps could not be loaded.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [mapsApiKey, tracking?.location, tracking?.route]);

  const etaMinutes = tracking?.route
    ? Math.max(1, Math.ceil(tracking.route.etaSeconds / 60))
    : null;
  const arrivalTime = tracking?.route
    ? new Date(
        new Date(tracking.route.calculatedAt).getTime() +
          tracking.route.etaSeconds * 1000,
      ).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : null;

  return (
    <section className="rounded-xl border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">Live ride tracking</h3>
          <p className="mt-1 text-sm text-gray-600">
            Route to drop-off: {dropoffLocation}
          </p>
        </div>
        {etaMinutes !== null && (
          <div className="rounded-lg bg-green-50 px-4 py-2 text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-800">
              Estimated arrival
            </p>
            <p className="text-xl font-bold text-green-900">
              {etaMinutes} min
            </p>
            <p className="text-xs text-green-800">{arrivalTime}</p>
          </div>
        )}
      </div>

      <div className="mt-4 h-72 overflow-hidden rounded-lg border bg-gray-100">
        {mapsApiKey && tracking?.location ? (
          <div
            ref={mapElement}
            aria-label="Live driver location and route map"
            className="h-full w-full"
          />
        ) : (
          <div className="grid h-full place-items-center px-6 text-center text-sm text-gray-600">
            <p>
              {!mapsApiKey
                ? "Google Maps is not configured. Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY."
                : "Waiting for the driver to share GPS location."}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-gray-600">
          {tracking?.location
            ? `Last GPS update: ${new Date(tracking.location.updatedAt).toLocaleTimeString()}${
                tracking.location.accuracy !== null
                  ? ` (accuracy +/- ${Math.round(tracking.location.accuracy)} m)`
                  : ""
              }`
            : tracking?.message || "Waiting for GPS location."}
        </p>
        {tracking?.route && (
          <p className="font-semibold text-gray-800">
            {(tracking.route.distanceMeters / 1000).toFixed(1)} km remaining
          </p>
        )}
      </div>

      {(requestError || mapError || tracking?.message) && (
        <p
          role={requestError || mapError ? "alert" : "status"}
          className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {requestError || mapError || tracking?.message}
        </p>
      )}
      {mapsApiKey && tracking?.route && (
        <p className="mt-3 text-xs text-gray-500">
          ETA is a traffic-aware estimate from Google Maps and may change with
          road conditions.
        </p>
      )}
    </section>
  );
}
