-- SineHub full database (schema + seed). Fresh install: import this file only.
-- Existing database that already has the old tables? Use 01_migration_v2.sql instead.
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS `sinehub` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `sinehub`;

DROP TABLE IF EXISTS `reservation_snacks`, `reviews`, `reservations`, `showtimes`, `snackbar_items`, `movies`, `users`;

CREATE TABLE `users` (
  `UserID` int(11) NOT NULL AUTO_INCREMENT,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `IsVerified` tinyint(4) NOT NULL DEFAULT 0,
  `Role` varchar(20) NOT NULL DEFAULT 'customer',
  `VerificationToken` varchar(64) NULL,
  `CreatedAt` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `IDX_users_email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `movies` (
  `MovieID` int(11) NOT NULL AUTO_INCREMENT,
  `Title` varchar(150) NOT NULL,
  `Synopsis` text NOT NULL,
  `DurationMinutes` int(11) NOT NULL,
  `Genre` varchar(50) NOT NULL,
  `ReleaseDate` date NOT NULL,
  PRIMARY KEY (`MovieID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `showtimes` (
  `ShowtimeID` int(11) NOT NULL AUTO_INCREMENT,
  `MovieID` int(11) NOT NULL,
  `ScreenName` varchar(50) NOT NULL,
  `ShowtimeDateTime` datetime NOT NULL,
  `TicketPrice` decimal(10,2) NOT NULL,
  `Capacity` int(11) NOT NULL DEFAULT 50,
  PRIMARY KEY (`ShowtimeID`),
  KEY `FK_showtimes_movie` (`MovieID`),
  CONSTRAINT `FK_showtimes_movie` FOREIGN KEY (`MovieID`) REFERENCES `movies` (`MovieID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `snackbar_items` (
  `ItemID` int(11) NOT NULL AUTO_INCREMENT,
  `ItemName` varchar(100) NOT NULL,
  `Category` varchar(50) NOT NULL,
  `Price` decimal(10,2) NOT NULL,
  `StockQuantity` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`ItemID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `reservations` (
  `ReservationID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `ShowtimeID` int(11) NOT NULL,
  `NumberOfSeats` int(11) NOT NULL,
  `SeatNumbers` varchar(255) NULL,
  `TotalAmount` decimal(10,2) NOT NULL,
  `ReservationStatus` varchar(20) NOT NULL DEFAULT 'confirmed',
  `ReservationDate` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`ReservationID`),
  KEY `FK_res_user` (`UserID`),
  KEY `FK_res_showtime` (`ShowtimeID`),
  CONSTRAINT `FK_res_user` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE CASCADE,
  CONSTRAINT `FK_res_showtime` FOREIGN KEY (`ShowtimeID`) REFERENCES `showtimes` (`ShowtimeID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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

CREATE TABLE `reviews` (
  `ReviewID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `MovieID` int(11) NOT NULL,
  `Score` int(11) NOT NULL,
  `Comment` text DEFAULT NULL,
  `ReviewDate` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`ReviewID`),
  UNIQUE KEY `UQ_reviews_user_movie` (`UserID`,`MovieID`),
  KEY `FK_reviews_movie` (`MovieID`),
  CONSTRAINT `FK_reviews_user` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE CASCADE,
  CONSTRAINT `FK_reviews_movie` FOREIGN KEY (`MovieID`) REFERENCES `movies` (`MovieID`) ON DELETE CASCADE,
  CONSTRAINT `CHK_reviews_score` CHECK (`Score` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Seed data. The two accounts are your existing ones (passwords unchanged);
-- Test User is the admin. Register more accounts through POST /api/v1/auth/register.
INSERT INTO `users` (`UserID`,`FirstName`,`LastName`,`Email`,`PasswordHash`,`IsVerified`,`Role`,`CreatedAt`) VALUES
(1,'Test','User','test@sinehub.local','$2b$10$9eMrm0IOg6jhVUDJkieJ7O4.YqDQj6qkGM4AipzqDYkol19HlxyIS',1,'admin','2026-11-28 02:59:38.519075'),
(3,'Lilith','Cruz','lili.cruz@example.com','$2b$10$PDv1xJFuKFzmN.78aIX8HugYLqUzLAB7laQaltI59KiFLIzAiV1hW',0,'customer','2026-11-28 03:54:37.768270');

INSERT INTO `movies` (`MovieID`,`Title`,`Synopsis`,`DurationMinutes`,`Genre`,`ReleaseDate`) VALUES
(1,'The Blue Skies','A dramatic story set across Manila.',129,'Drama','2026-12-10'),
(2,'Midnight Run','A courier races across the city before sunrise.',110,'Action','2026-12-12'),
(3,'Laughing Matters','Three friends open a failing comedy bar.',98,'Comedy','2026-12-15');

INSERT INTO `showtimes` (`ShowtimeID`,`MovieID`,`ScreenName`,`ShowtimeDateTime`,`TicketPrice`,`Capacity`) VALUES
(1,1,'Cinema 1','2026-12-13 02:30:00',320.00,50),
(2,1,'Cinema 2','2026-12-13 02:30:00',300.00,50),
(3,2,'Cinema 1','2026-12-14 18:00:00',320.00,60),
(4,3,'Cinema 3','2026-12-15 20:30:00',280.00,40);

INSERT INTO `snackbar_items` (`ItemID`,`ItemName`,`Category`,`Price`,`StockQuantity`) VALUES
(1,'Large Popcorn','Snack',150.00,50),
(2,'Medium Soda','Drink',80.00,80),
(3,'Nachos','Snack',120.00,40);

INSERT INTO `reviews` (`UserID`,`MovieID`,`Score`,`Comment`) VALUES
(3,1,5,'Beautiful story.');

ALTER TABLE `users` AUTO_INCREMENT=4;
