import { pgTable, varchar, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const botSettingsTable = pgTable("bot_settings", {
  userId: varchar("user_id", { length: 255 }).primaryKey().references(() => usersTable.id),
  welcomeMessage: text("welcome_message"),
  awayMessage: text("away_message"),
  autoReplyEnabled: boolean("auto_reply_enabled").notNull().default(true),
  prefix: varchar("prefix", { length: 10 }).notNull().default("😈"),
  timezone: varchar("timezone", { length: 100 }).notNull().default("Asia/Riyadh"),
  language: varchar("language", { length: 10 }).notNull().default("ar"),
  notifyOnNewContact: boolean("notify_on_new_contact").notNull().default(false),
  blockUnknown: boolean("block_unknown").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type BotSettings = typeof botSettingsTable.$inferSelect;
export type InsertBotSettings = typeof botSettingsTable.$inferInsert;
