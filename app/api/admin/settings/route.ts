import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { getSystemSettings } from "@/lib/system-settings";

export async function GET() {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  try {
    return NextResponse.json({ settings: await getSystemSettings() }, { status: 200 });
  } catch (error) {
    console.error("Get admin system settings error:", error);
    return NextResponse.json({ message: "Unable to retrieve system settings." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAdminSession();
  if ("error" in authorization) return authorization.error;

  let body: { bookingsEnabled?: unknown; supportEmail?: unknown; supportPhone?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const updates: Record<string, string> = {};
  if (body.bookingsEnabled !== undefined) {
    if (typeof body.bookingsEnabled !== "boolean") {
      return NextResponse.json({ message: "Booking availability must be enabled or disabled." }, { status: 400 });
    }
    updates.bookingsEnabled = String(body.bookingsEnabled);
  }

  if (body.supportEmail !== undefined) {
    if (
      typeof body.supportEmail !== "string" ||
      body.supportEmail.length > 254 ||
      (body.supportEmail !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.supportEmail))
    ) {
      return NextResponse.json({ message: "Enter a valid support email address." }, { status: 400 });
    }
    updates.supportEmail = body.supportEmail.trim();
  }

  if (body.supportPhone !== undefined) {
    if (typeof body.supportPhone !== "string" || body.supportPhone.length > 32) {
      return NextResponse.json({ message: "Support phone must be 32 characters or fewer." }, { status: 400 });
    }
    updates.supportPhone = body.supportPhone.trim();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ message: "No settings were provided." }, { status: 400 });
  }

  try {
    await prisma.$transaction(async (transaction) => {
      for (const [key, value] of Object.entries(updates)) {
        await transaction.systemSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        });
      }

      await transaction.auditLog.create({
        data: {
          actorUserId: authorization.session.userId,
          action: "SYSTEM_SETTINGS_UPDATED",
          entityType: "SystemSetting",
          details: JSON.stringify(updates),
        },
      });

    });
    const settings = await getSystemSettings();

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error("Update admin system settings error:", error);
    return NextResponse.json({ message: "Unable to update system settings." }, { status: 500 });
  }
}
