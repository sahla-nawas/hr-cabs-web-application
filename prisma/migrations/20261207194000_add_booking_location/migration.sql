CREATE TABLE `BookingLocation` (
    `bookingId` INTEGER NOT NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `accuracy` DOUBLE NULL,
    `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `etaSeconds` INTEGER NULL,
    `etaDistanceMeters` INTEGER NULL,
    `etaPolyline` TEXT NULL,
    `etaUpdatedAt` DATETIME(3) NULL,
    `etaOriginLatitude` DOUBLE NULL,
    `etaOriginLongitude` DOUBLE NULL,

    PRIMARY KEY (`bookingId`),
    CONSTRAINT `BookingLocation_bookingId_fkey`
        FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
