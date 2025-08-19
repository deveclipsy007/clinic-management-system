CREATE TABLE `patients` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(100) NOT NULL,
	`phone` text(20) NOT NULL,
	`email` text(100),
	`birth_date` text,
	`cpf` text(14),
	`address` text,
	`medical_history` text,
	`emergency_contact` text,
	`emergency_phone` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `doctors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(100) NOT NULL,
	`specialty` text(50) NOT NULL,
	`crm` text(20) NOT NULL,
	`phone` text(20),
	`email` text(100),
	`schedule_start` text,
	`schedule_end` text,
	`consultation_duration` integer DEFAULT 30,
	`active` integer DEFAULT 1,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `specialties` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(50) NOT NULL,
	`description` text,
	`active` integer DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text(50) NOT NULL,
	`email` text(100) NOT NULL,
	`password_hash` text(255) NOT NULL,
	`full_name` text(100) NOT NULL,
	`role` text(20) DEFAULT 'user',
	`active` integer DEFAULT 1,
	`last_login` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `appointments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`patient_id` integer NOT NULL,
	`doctor_id` integer NOT NULL,
	`appointment_date` text NOT NULL,
	`appointment_time` text NOT NULL,
	`status` text(20) DEFAULT 'agendado',
	`notes` text,
	`symptoms` text,
	`diagnosis` text,
	`prescription` text,
	`follow_up_date` text,
	`consultation_fee` real,
	`payment_status` text(20) DEFAULT 'pendente',
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `appointment_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`appointment_id` integer NOT NULL,
	`old_status` text,
	`new_status` text,
	`old_date` text,
	`new_date` text,
	`old_time` text,
	`new_time` text,
	`reason` text,
	`changed_by` text,
	`changed_at` text DEFAULT CURRENT_TIMESTAMP
);
