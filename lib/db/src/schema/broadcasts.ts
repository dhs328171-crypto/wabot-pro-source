import { pgTable, serial, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./auth";

export const broadcastListsTable = pgTable("broadcast_lists", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 255 }).notNull().references(() => usersTable.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: varchar("description", { length: 500 }),
  memberCount: integer("member_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const broadcastMembersTable = pgTable("broadcast_members", {
  id: serial("id").primaryKey(),
  listId: integer("list_id").notNull().references(() => broadcastListsTable.id),
  phoneNumber: varchar("phone_number", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type BroadcastList = typeof broadcastListsTable.$inferSelect;
export type BroadcastMember = typeof broadcastMembersTable.$inferSelect;
