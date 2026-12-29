type Coordinates = {
  latitude: number;
  longitude: number;
};

type GoogleRoutesResponse = {
  routes?: {
    duration?: string;
    distanceMeters?: number;
    polyline?: { encodedPolyline?: string };
  }[];
};

export async function calculateGoogleRoute(
  origin: Coordinates,
  destination: string,
) {
  const apiKey = process.env.GOOGLE_MAPS_ROUTES_API_KEY;
  if (!apiKey) {
    return null;
  }

  const response = await fetch(
    "https://routes.googleapis.com/directions/v2:computeRoutes",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
      },
      body: JSON.stringify({
        origin: {
          location: {
            latLng: {
              latitude: origin.latitude,
              longitude: origin.longitude,
            },
          },
        },
        destination: { address: destination },
        travelMode: "DRIVE",
        routingPreference: "TRAFFIC_AWARE",
        languageCode: "en",
        units: "METRIC",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok) {
    throw new Error(`Google Routes API returned HTTP ${response.status}.`);
  }

  const data = (await response.json()) as GoogleRoutesResponse;
  const route = data.routes?.[0];
  const durationSeconds = Number.parseFloat(
    route?.duration?.replace(/s$/, "") ?? "",
  );
  const distanceMeters = route?.distanceMeters;
  const encodedPolyline = route?.polyline?.encodedPolyline;

  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0 ||
    typeof distanceMeters !== "number" ||
    !Number.isSafeInteger(distanceMeters) ||
    !encodedPolyline
  ) {
    throw new Error("Google Routes API returned an incomplete route.");
  }

  return {
    etaSeconds: Math.ceil(durationSeconds),
    distanceMeters,
    encodedPolyline,
  };
}
