CREATE TABLE `discordConfig` (
	`id` int NOT NULL DEFAULT 1,
	`guildId` varchar(64) NOT NULL DEFAULT '',
	`roleId` varchar(64) NOT NULL DEFAULT '',
	`botToken` varchar(255) NOT NULL DEFAULT '',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `discordConfig_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `discordMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`discordId` varchar(64) NOT NULL,
	`username` varchar(120) NOT NULL,
	`displayName` varchar(160) NOT NULL,
	`roleId` varchar(64) NOT NULL,
	`roleName` varchar(120) NOT NULL DEFAULT 'رتبة العمليات',
	`avatar` varchar(255),
	`online` int NOT NULL DEFAULT 0,
	`syncedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `discordMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `discordMembers_discordId_unique` UNIQUE(`discordId`)
);
--> statement-breakpoint
ALTER TABLE `reports` MODIFY COLUMN `submittedBy` varchar(120) NOT NULL DEFAULT 'قطاع IAA';