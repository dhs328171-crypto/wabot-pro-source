import { Router, type IRouter } from "express";
import { db, messagesTable, contactsTable, commandsTable } from "@workspace/db";
import { count, eq, gte, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const userId = req.user!.id;
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [totalMsgs, incomingMsgs, outgoingMsgs, totalContacts, activeCommands, last24h] = await Promise.all([
    db.select({ count: count() }).from(messagesTable).where(eq(messagesTable.userId, userId)),
    db.select({ count: count() }).from(messagesTable).where(and(eq(messagesTable.userId, userId), eq(messagesTable.direction, "incoming"))),
    db.select({ count: count() }).from(messagesTable).where(and(eq(messagesTable.userId, userId), eq(messagesTable.direction, "outgoing"))),
    db.select({ count: count() }).from(contactsTable).where(eq(contactsTable.userId, userId)),
    db.select({ count: count() }).from(commandsTable).where(and(eq(commandsTable.userId, userId), eq(commandsTable.isActive, true))),
    db.select({ count: count() }).from(messagesTable).where(and(eq(messagesTable.userId, userId), gte(messagesTable.timestamp, oneDayAgo))),
  ]);

  res.json({
    totalMessages: totalMsgs[0]?.count ?? 0,
    incomingMessages: incomingMsgs[0]?.count ?? 0,
    outgoingMessages: outgoingMsgs[0]?.count ?? 0,
    totalContacts: totalContacts[0]?.count ?? 0,
    activeCommands: activeCommands[0]?.count ?? 0,
    messagesLast24h: last24h[0]?.count ?? 0,
  });
});

export default router;
