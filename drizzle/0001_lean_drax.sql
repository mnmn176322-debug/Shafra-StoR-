CREATE TABLE `activity` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actor` enum('ministry','sector','system') NOT NULL DEFAULT 'system',
	`action` varchar(160) NOT NULL,
	`detail` text,
	`entityType` varchar(32),
	`entityId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activity_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `budgetLines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`allocated` int NOT NULL DEFAULT 0,
	`spent` int NOT NULL DEFAULT 0,
	`fiscalYear` int NOT NULL DEFAULT 2026,
	`sortOrder` int NOT NULL DEFAULT 0,
	CONSTRAINT `budgetLines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `receipts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(24) NOT NULL,
	`direction` enum('in','out') NOT NULL DEFAULT 'in',
	`category` varchar(64) NOT NULL DEFAULT 'مكافأة مهمة',
	`amount` int NOT NULL DEFAULT 0,
	`method` enum('transfer','cash','cheque') NOT NULL DEFAULT 'transfer',
	`reference` varchar(120) NOT NULL,
	`description` text NOT NULL,
	`status` enum('confirmed','pending') NOT NULL DEFAULT 'confirmed',
	`taskId` int,
	`party` varchar(120) NOT NULL DEFAULT 'وزارة العدل',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `receipts_id` PRIMARY KEY(`id`),
	CONSTRAINT `receipts_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(24) NOT NULL,
	`taskId` int,
	`title` varchar(255) NOT NULL,
	`summary` text NOT NULL,
	`content` text NOT NULL,
	`submittedBy` varchar(120) NOT NULL DEFAULT 'قطاع عبدالصمد',
	`status` enum('submitted','approved','rejected') NOT NULL DEFAULT 'submitted',
	`reviewNote` text,
	`reviewedBy` varchar(120),
	`reviewedAt` timestamp,
	`reward` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reports_id` PRIMARY KEY(`id`),
	CONSTRAINT `reports_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(24) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`category` varchar(64) NOT NULL DEFAULT 'عمليات',
	`priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
	`status` enum('pending','in_progress','submitted','approved','rejected') NOT NULL DEFAULT 'pending',
	`reward` int NOT NULL DEFAULT 0,
	`progress` int NOT NULL DEFAULT 0,
	`assignee` varchar(120) NOT NULL DEFAULT 'فريق العمليات',
	`dueDate` timestamp,
	`createdBy` varchar(120) NOT NULL DEFAULT 'وزارة العدل',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tasks_id` PRIMARY KEY(`id`),
	CONSTRAINT `tasks_code_unique` UNIQUE(`code`)
);
