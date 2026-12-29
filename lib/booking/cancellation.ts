const PICKUP_TIME_ZONE = "Asia/Colombo";
const CUSTOMER_CANCELLABLE_STATUSES = [
  "Pending",
  "Confirmed",
  "Driver Assigned",
] as const;

const pickupTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: PICKUP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function getPickupInstant(pickupDate: Date, pickupTime: string): Date | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(pickupTime);
  if (!match || Number.isNaN(pickupDate.getTime())) {
    return null;
  }

  const wallTimeAsUtc = Date.UTC(
    pickupDate.getUTCFullYear(),
    pickupDate.getUTCMonth(),
    pickupDate.getUTCDate(),
    Number(match[1]),
    Number(match[2]),
  );
  let timestamp = wallTimeAsUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = pickupTimeFormatter.formatToParts(new Date(timestamp));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((value) => value.type === type)?.value);
    const localTimeAsUtc = Date.UTC(
      part("year"),
      part("month") - 1,
      part("day"),
      part("hour"),
      part("minute"),
    );
    const offset = localTimeAsUtc - timestamp;
    timestamp = wallTimeAsUtc - offset;
  }

  return new Date(timestamp);
}

export function canCustomerCancelBooking(
  status: string,
  pickupDate: Date,
  pickupTime: string,
  now = new Date(),
) {
  if (!(CUSTOMER_CANCELLABLE_STATUSES as readonly string[]).includes(status)) {
    return false;
  }

  const pickupAt = getPickupInstant(pickupDate, pickupTime);
  return pickupAt !== null && pickupAt.getTime() > now.getTime();
}
