import { Router, type IRouter } from "express";
import { db, messagesTable } from "@workspace/db";
import { GetMessagesQueryParams, SendMessageBody, SendMessageResponse } from "@workspace/api-zod";
import { desc, count, eq } from "drizzle-orm";
import { sendWhatsAppMessage, getBotStatus } from "../lib/whatsappService.js";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const userId = req.user!.id;
  const query = GetMessagesQueryParams.parse(req.query);
  const limit = query.limit ?? 50;
  const offset = query.offset ?? 0;

  const [messages, totalResult] = await Promise.all([
    db.select().from(messagesTable)
      .where(eq(messagesTable.userId, userId))
      .orderBy(desc(messagesTable.timestamp))
      .limit(limit).offset(offset),
    db.select({ count: count() }).from(messagesTable).where(eq(messagesTable.userId, userId)),
  ]);

  res.json({
    messages: messages.map((m) => ({ ...m, timestamp: m.timestamp.toISOString() })),
    total: totalResult[0]?.count ?? 0,
  });
});

router.post("/send", async (req, res) => {
  const userId = req.user!.id;
  const body = SendMessageBody.parse(req.body);
  const status = getBotStatus(userId);

  if (!status.connected) {
    return res.status(400).json({ success: false, message: "Bot is not connected" });
  }

  const success = await sendWhatsAppMessage(userId, body.phoneNumber, body.message);
  const data = SendMessageResponse.parse({
    success,
    message: success ? "Message sent successfully" : "Failed to send message",
  });

  return res.json(data);
});

export default router;
