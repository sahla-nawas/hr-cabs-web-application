import { prisma } from "@/lib/prisma";

export const DEFAULT_SYSTEM_SETTINGS = {
  bookingsEnabled: true,
  supportEmail: "support@hrcabs.lk",
  supportPhone: "",
};

export async function getSystemSettings() {
  const rows = await prisma.systemSetting.findMany({
    where: {
      key: { in: ["bookingsEnabled", "supportEmail", "supportPhone"] },
    },
  });
  const settings = new Map(rows.map((row) => [row.key, row.value]));

  return {
    bookingsEnabled:
      settings.get("bookingsEnabled") === undefined
        ? DEFAULT_SYSTEM_SETTINGS.bookingsEnabled
        : settings.get("bookingsEnabled") === "true",
    supportEmail:
      settings.get("supportEmail") ?? DEFAULT_SYSTEM_SETTINGS.supportEmail,
    supportPhone:
      settings.get("supportPhone") ?? DEFAULT_SYSTEM_SETTINGS.supportPhone,
  };
}
