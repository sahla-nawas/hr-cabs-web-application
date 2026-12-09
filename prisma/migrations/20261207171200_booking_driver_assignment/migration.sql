ALTER TABLE `Booking`
    ADD COLUMN `driverId` INTEGER NULL,
    ADD INDEX `Booking_driverId_idx` (`driverId`);

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_driverId_fkey`
    FOREIGN KEY (`driverId`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;
