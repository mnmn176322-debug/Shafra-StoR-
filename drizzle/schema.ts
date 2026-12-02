import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between users.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/** المهام التي ترسلها وزارة العدل إلى القطاع. */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 64 }).notNull().default("عمليات"),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).notNull().default("medium"),
  status: mysqlEnum("status", ["pending", "in_progress", "submitted", "approved", "rejected"])
    .notNull()
    .default("pending"),
  reward: int("reward").notNull().default(0),
  progress: int("progress").notNull().default(0),
  assignee: varchar("assignee", { length: 120 }).notNull().default("فريق العمليات"),
  dueDate: timestamp("dueDate"),
  createdBy: varchar("createdBy", { length: 120 }).notNull().default("وزارة العدل"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** التقارير التي يرفعها القطاع عن المهام. */
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  taskId: int("taskId"),
  title: varchar("title", { length: 255 }).notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  submittedBy: varchar("submittedBy", { length: 120 }).notNull().default("قطاع IAA"),
  status: mysqlEnum("status", ["submitted", "approved", "rejected"]).notNull().default("submitted"),
  reviewNote: text("reviewNote"),
  reviewedBy: varchar("reviewedBy", { length: 120 }),
  reviewedAt: timestamp("reviewedAt"),
  reward: int("reward").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** سجل القبض: كل الحركات المالية بين الوزارة والقطاع. */
export const receipts = mysqlTable("receipts", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 24 }).notNull().unique(),
  direction: mysqlEnum("direction", ["in", "out"]).notNull().default("in"),
  category: varchar("category", { length: 64 }).notNull().default("مكافأة مهمة"),
  amount: int("amount").notNull().default(0),
  method: mysqlEnum("method", ["transfer", "cash", "cheque"]).notNull().default("transfer"),
  reference: varchar("reference", { length: 120 }).notNull(),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["confirmed", "pending"]).notNull().default("confirmed"),
  taskId: int("taskId"),
  party: varchar("party", { length: 120 }).notNull().default("وزارة العدل"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** بنود ميزانية القطاع. */
export const budgetLines = mysqlTable("budgetLines", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  allocated: int("allocated").notNull().default(0),
  spent: int("spent").notNull().default(0),
  fiscalYear: int("fiscalYear").notNull().default(2026),
  sortOrder: int("sortOrder").notNull().default(0),
});

/** سجل الحركة الموحّد لعرض آخر الأحداث. */
export const activity = mysqlTable("activity", {
  id: int("id").autoincrement().primaryKey(),
  actor: mysqlEnum("actor", ["ministry", "sector", "system"]).notNull().default("system"),
  action: varchar("action", { length: 160 }).notNull(),
  detail: text("detail"),
  entityType: varchar("entityType", { length: 32 }),
  entityId: int("entityId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/** إعدادات ربط Discord الخاصة بمركز العمليات. التوكن لا يُعاد للواجهة. */
export const discordConfig = mysqlTable("discordConfig", {
  id: int("id").primaryKey().default(1),
  guildId: varchar("guildId", { length: 64 }).notNull().default(""),
  roleId: varchar("roleId", { length: 64 }).notNull().default(""),
  botToken: varchar("botToken", { length: 255 }).notNull().default(""),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/** الأعضاء الذين يحملون رتبة مركز العمليات في Discord. */
export const discordMembers = mysqlTable("discordMembers", {
  id: int("id").autoincrement().primaryKey(),
  discordId: varchar("discordId", { length: 64 }).notNull().unique(),
  username: varchar("username", { length: 120 }).notNull(),
  displayName: varchar("displayName", { length: 160 }).notNull(),
  roleId: varchar("roleId", { length: 64 }).notNull(),
  roleName: varchar("roleName", { length: 120 }).notNull().default("رتبة العمليات"),
  avatar: varchar("avatar", { length: 255 }),
  online: int("online").notNull().default(0),
  syncedAt: timestamp("syncedAt").defaultNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;
export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
export type Receipt = typeof receipts.$inferSelect;
export type InsertReceipt = typeof receipts.$inferInsert;
export type BudgetLine = typeof budgetLines.$inferSelect;
export type Activity = typeof activity.$inferSelect;
export type DiscordConfig = typeof discordConfig.$inferSelect;
export type DiscordMember = typeof discordMembers.$inferSelect;
