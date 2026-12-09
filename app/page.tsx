import VehicleCatalogPage from "@/app/components/VehicleCatalogPage";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SYSTEM_SETTINGS, getSystemSettings } from "@/lib/system-settings";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let vehicles: Awaited<ReturnType<typeof prisma.vehicle.findMany>> = [];
  let vehicleLoadError: string | undefined;
  let settings = DEFAULT_SYSTEM_SETTINGS;
  let user: Awaited<ReturnType<typeof getSession>> = null;

  try {
    user = await getSession();
    vehicles = await prisma.vehicle.findMany({
      where: { status: "Available" },
      orderBy: { name: "asc" },
    });
    settings = await getSystemSettings();
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientInitializationError)) {
      throw error;
    }

    vehicleLoadError =
      "Check the database connection and credentials, then refresh this page.";
  }

  return (
    <VehicleCatalogPage
      vehicles={vehicles}
      vehicleLoadError={vehicleLoadError}
      settings={settings}
      user={user ? { name: user.name, role: user.role } : undefined}
    />
  );
}
