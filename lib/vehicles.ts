"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VEHICLE_STATUSES = ["Available", "Unavailable", "Maintenance"];

function readNumber(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" && value.trim() ? Number(value) : NaN;
}

export async function updateVehicleSettings(formData: FormData) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "OPERATIONS") {
    redirect("/");
  }

  const rawVehicleId = formData.get("vehicleId");
  const rawStatus = formData.get("status");
  const vehicleId =
    typeof rawVehicleId === "string" ? Number(rawVehicleId) : NaN;
  const selfDrivePrice = readNumber(formData, "selfDrivePrice");
  const withDriverPrice = readNumber(formData, "withDriverPrice");
  const depositAmount = readNumber(formData, "depositAmount");
  const includedDistance = readNumber(formData, "includedDistance");
  const extraDistancePrice = readNumber(formData, "extraDistancePrice");

  if (
    !Number.isSafeInteger(vehicleId) ||
    vehicleId < 1 ||
    vehicleId > 2147483647 ||
    typeof rawStatus !== "string" ||
    !Number.isFinite(selfDrivePrice) ||
    selfDrivePrice < 0 ||
    !Number.isFinite(withDriverPrice) ||
    withDriverPrice < 0 ||
    (selfDrivePrice === 0 && withDriverPrice === 0) ||
    !Number.isFinite(depositAmount) ||
    depositAmount < 0 ||
    !Number.isSafeInteger(includedDistance) ||
    includedDistance < 0 ||
    !Number.isFinite(extraDistancePrice) ||
    extraDistancePrice < 0
  ) {
    redirect("/operations/vehicles?vehicle=invalid");
  }

  const outcome = await prisma.$transaction(async (transaction) => {
    const vehicle = await transaction.vehicle.findUnique({
      where: { id: vehicleId },
    });

    if (!vehicle) {
      return "unavailable";
    }

    if (
      !VEHICLE_STATUSES.includes(rawStatus) &&
      rawStatus !== vehicle.status
    ) {
      return "invalid";
    }

    const updatedVehicle = await transaction.vehicle.update({
      where: { id: vehicleId },
      data: {
        status: rawStatus,
        selfDrivePrice,
        withDriverPrice,
        depositAmount,
        includedDistance,
        extraDistancePrice,
      },
    });

    await transaction.auditLog.create({
      data: {
        actorUserId: session.userId,
        action: "VEHICLE_SETTINGS_UPDATED",
        entityType: "Vehicle",
        entityId: String(vehicleId),
        details: JSON.stringify({
          before: {
            status: vehicle.status,
            selfDrivePrice: vehicle.selfDrivePrice,
            withDriverPrice: vehicle.withDriverPrice,
            depositAmount: vehicle.depositAmount,
            includedDistance: vehicle.includedDistance,
            extraDistancePrice: vehicle.extraDistancePrice,
          },
          after: {
            status: updatedVehicle.status,
            selfDrivePrice: updatedVehicle.selfDrivePrice,
            withDriverPrice: updatedVehicle.withDriverPrice,
            depositAmount: updatedVehicle.depositAmount,
            includedDistance: updatedVehicle.includedDistance,
            extraDistancePrice: updatedVehicle.extraDistancePrice,
          },
        }),
      },
    });

    return "updated";
  });

  if (outcome !== "updated") {
    redirect(
      outcome === "invalid"
        ? "/operations/vehicles?vehicle=invalid"
        : "/operations/vehicles?vehicle=unavailable"
    );
  }

  revalidatePath("/operations");
  revalidatePath("/operations/vehicles");
  revalidatePath("/customer");
  redirect("/operations/vehicles?vehicle=updated");
}
