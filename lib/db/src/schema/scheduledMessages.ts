import { pgTable, serial, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const scheduledMessagesTable = pgTable("scheduled_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => usersTable.id),
  phoneNumber: varchar("phone_number", { length: 100 }).notNull(),
  contactName: varchar("contact_name", { length: 255 }),
  message: text("message").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  sentAt: timestamp("sent_at"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ScheduledMessage = typeof scheduledMessagesTable.$inferSelect;
export type InsertScheduledMessage = typeof scheduledMessagesTable.$inferInsert;
