-- backend/database/schema.sql
CREATE DATABASE IF NOT EXISTS `sih_kisan_procure`;
USE `sih_kisan_procure`;

CREATE TABLE `procurement_centres` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `centre_name` VARCHAR(150) NOT NULL,
    `centre_code` VARCHAR(30) NOT NULL UNIQUE,
    `total_counters` INT NOT NULL DEFAULT 4
    -- TODO: add remaining columns (address, district, lat/lng, etc.)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `mobile_number` VARCHAR(15) NOT NULL UNIQUE,
    `role` ENUM('farmer', 'centre_officer', 'admin') NOT NULL DEFAULT 'farmer',
    `assigned_centre_id` INT,
    FOREIGN KEY (`assigned_centre_id`) REFERENCES `procurement_centres`(`id`)
    -- TODO: add remaining columns (password_hash, aadhar, created_at, etc.)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- TODO: Paste the remaining table definitions here:
-- commodities, centre_slot_configs, procurement_tokens,
-- quality_inspections, weighment_records, procurement_receipts,
-- payments, notifications
