import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const pw = await bcrypt.hash("Password123!", 10);

  const users = [
    { name: "Admin", email: "admin@hrcabs.test", role: "ADMIN" },
    { name: "Operations", email: "ops@hrcabs.test", role: "OPERATIONS" },
    { name: "Driver One", email: "driver@hrcabs.test", role: "DRIVER" },
    { name: "Customer One", email: "customer@hrcabs.test", role: "CUSTOMER" },
    { name: "Customer Support", email: "support@hrcabs.test", role: "CUSTOMER_SUPPORT" },
  ] as const;

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        password: pw,
        role: u.role,
      },
    });
  }
  const vehicles = [
    {
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2015,
      colour: "Blue",
      selfDrivePrice: 8000,
      includedDistance: 300,
      extraDistancePrice: 30,
    },
    {
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2015,
      colour: "Purple",
      selfDrivePrice: 8000,
      includedDistance: 300,
      extraDistancePrice: 30,
    },
    {
      name: "Suzuki WagonR 44s Stingray J Style",
      type: "Car",
      year: 2016,
      colour: "White",
      selfDrivePrice: 8000,
      includedDistance: 300,
      extraDistancePrice: 30,
    },
    {
      name: "Suzuki WagonR 44s FZ",
      type: "Car",
      year: 2018,
      colour: "Black",
      selfDrivePrice: 8000,
      includedDistance: 300,
      extraDistancePrice: 30,
    },
    {
      name: "Suzuki Every DA17",
      type: "Van",
      year: 2018,
      colour: "White",
      selfDrivePrice: 8000,
      includedDistance: 300,
      extraDistancePrice: 30,
    },
    {
      name: "Toyota Hiace Super GL",
      type: "Van",
      year: 2026,
      colour: "White",
      selfDrivePrice: 0,
      includedDistance: 0,
      extraDistancePrice: 0,
    },
  ] as const;

  for (const vehicle of vehicles) {
    const existingVehicle = await prisma.vehicle.findFirst({
      where: {
        name: vehicle.name,
        year: vehicle.year,
        colour: vehicle.colour,
      },
    });

    if (!existingVehicle) {
      await prisma.vehicle.create({
        data: {
          ...vehicle,
          status: "Available",
        },
      });
    }
  }

  console.log(`Seeded demo users and ${vehicles.length} sample vehicles.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });