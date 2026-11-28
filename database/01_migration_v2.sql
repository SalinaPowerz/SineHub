-- SineHub v2 migration: run ONCE on your existing `sinehub` database
-- (phpMyAdmin > sinehub > SQL tab > paste > Go).
-- Needed because TypeORM `synchronize` is false.

USE `sinehub`;

-- 1) Roles + email verification
ALTER TABLE `users`
  ADD COLUMN `Role` varchar(20) NOT NULL DEFAULT 'customer' AFTER `IsVerified`,
  ADD COLUMN `VerificationToken` varchar(64) NULL AFTER `Role`;

-- 2) Seat capacity per showing
ALTER TABLE `showtimes`
  ADD COLUMN `Capacity` int(11) NOT NULL DEFAULT 50 AFTER `TicketPrice`;
UPDATE `showtimes` SET `ScreenName` = TRIM(`ScreenName`);   -- fixes 'Cinema 2 '

-- 3) Optional seat selection on reservations
ALTER TABLE `reservations`
  ADD COLUMN `SeatNumbers` varchar(255) NULL AFTER `NumberOfSeats`;

-- 4) Snack pre-orders
CREATE TABLE `reservation_snacks` (
  `ReservationSnackID` int(11) NOT NULL AUTO_INCREMENT,
  `ReservationID` int(11) NOT NULL,
  `ItemID` int(11) NOT NULL,
  `Quantity` int(11) NOT NULL,
  `UnitPrice` decimal(10,2) NOT NULL,
  PRIMARY KEY (`ReservationSnackID`),
  KEY `IDX_resnack_reservation` (`ReservationID`),
  KEY `IDX_resnack_item` (`ItemID`),
  CONSTRAINT `FK_resnack_reservation` FOREIGN KEY (`ReservationID`) REFERENCES `reservations` (`ReservationID`) ON DELETE CASCADE,
  CONSTRAINT `FK_resnack_item` FOREIGN KEY (`ItemID`) REFERENCES `snackbar_items` (`ItemID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 5) One review per user per movie ("Duplicate review" 409)
ALTER TABLE `reviews`
  ADD UNIQUE KEY `UQ_reviews_user_movie` (`UserID`, `MovieID`);

-- 6) Make the demo account an admin (password unchanged)
UPDATE `users` SET `Role` = 'admin' WHERE `Email` = 'test@sinehub.local';
