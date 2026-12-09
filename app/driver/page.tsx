import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import DriverDashboard from "./DriverDashboard";

export default async function DriverPage() {
  const session = await getSession();

  if (!session) {
    redirect("/driver/login");
  }

  if (session.role !== "DRIVER") {
    redirect("/");
  }

  return <DriverDashboard driverName={session.name} />;
}
