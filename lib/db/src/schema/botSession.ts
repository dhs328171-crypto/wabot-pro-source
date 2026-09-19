import { pgTable, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

export const botSessionTable = pgTable("bot_sessions", {
  userId: varchar("user_id", { length: 255 }).primaryKey().references(() => usersTable.id),
  phoneNumber: varchar("phone_number", { length: 50 }),
  name: varchar("name", { length: 255 }),
  state: varchar("state", { length: 30 }).notNull().default("disconnected"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBotSessionSchema = createInsertSchema(botSessionTable);
export type InsertBotSession = z.infer<typeof insertBotSessionSchema>;
export type BotSession = typeof botSessionTable.$inferSelect;
