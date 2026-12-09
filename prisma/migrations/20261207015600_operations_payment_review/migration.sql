ALTER TABLE `BookingDemoPayment`
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    ADD COLUMN `confirmedAt` DATETIME(3) NULL,
    ADD COLUMN `confirmedById` INTEGER NULL,
    ADD INDEX `BookingDemoPayment_status_createdAt_idx` (`status`, `createdAt`),
    ADD INDEX `BookingDemoPayment_confirmedById_idx` (`confirmedById`);

ALTER TABLE `BookingDemoPayment`
    ADD CONSTRAINT `BookingDemoPayment_confirmedById_fkey`
    FOREIGN KEY (`confirmedById`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

UPDATE `BookingDemoPayment` AS payment
JOIN `Booking` AS booking ON booking.`id` = payment.`bookingId`
SET payment.`status` = 'CONFIRMED',
    payment.`confirmedAt` = payment.`createdAt`
WHERE booking.`status` = 'Confirmed';
