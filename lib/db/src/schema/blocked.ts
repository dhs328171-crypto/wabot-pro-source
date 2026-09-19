import { pgTable, serial, varchar, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const blockedContactsTable = pgTable("blocked_contacts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => usersTable.id),
  phoneNumber: varchar("phone_number", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }),
  reason: varchar("reason", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BlockedContact = typeof blockedContactsTable.$inferSelect;
export type InsertBlockedContact = typeof blockedContactsTable.$inferInsert;
