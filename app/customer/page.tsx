import { redirect } from "next/navigation";
import VehicleCatalogPage from "@/app/components/VehicleCatalogPage";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSystemSettings } from "@/lib/system-settings";

export default async function CustomerPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { name: true },
  });

  if (!user) {
    redirect("/login");
  }

  const vehicles = await prisma.vehicle.findMany({
    where: { status: "Available" },
    orderBy: { name: "asc" },
  });
  const settings = await getSystemSettings();

  return (
    <VehicleCatalogPage
      vehicles={vehicles}
      user={{ name: user.name, role: session.role }}
      settings={settings}
    />
  );
}
