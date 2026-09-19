import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { scheduledMessagesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { sendWhatsAppMessage } from "../lib/whatsappService.js";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const rows = await db.select().from(scheduledMessagesTable)
    .where(eq(scheduledMessagesTable.userId, userId));
  res.json({ scheduled: rows });
});

router.post("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const { phoneNumber, message, scheduledAt, contactName } = req.body;
  if (!phoneNumber || !message || !scheduledAt) {
    res.status(400).json({ error: "phoneNumber, message, and scheduledAt are required" }); return;
  }
  const schedDate = new Date(scheduledAt);
  if (isNaN(schedDate.getTime()) || schedDate <= new Date()) {
    res.status(400).json({ error: "scheduledAt must be a future date" }); return;
  }
  const [row] = await db.insert(scheduledMessagesTable).values({
    userId, phoneNumber: String(phoneNumber).trim(),
    contactName: contactName ? String(contactName).trim() : null,
    message: String(message).trim(),
    scheduledAt: schedDate,
    status: "pending",
  }).returning();
  res.status(201).json(row);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const id = parseInt(String(req.params.id));
  const rows = await db.select().from(scheduledMessagesTable)
    .where(and(eq(scheduledMessagesTable.id, id), eq(scheduledMessagesTable.userId, userId)));
  if (!rows[0]) { res.status(404).json({ error: "Not found" }); return; }
  await db.delete(scheduledMessagesTable)
    .where(and(eq(scheduledMessagesTable.id, id), eq(scheduledMessagesTable.userId, userId)));
  res.json({ success: true });
});

// Background scheduler check - every minute
setInterval(async () => {
  try {
    const now = new Date();
    const pending = await db.select().from(scheduledMessagesTable)
      .where(eq(scheduledMessagesTable.status, "pending"));
    for (const msg of pending) {
      if (msg.scheduledAt <= now) {
        const sent = await sendWhatsAppMessage(msg.userId, msg.phoneNumber, msg.message);
        await db.update(scheduledMessagesTable)
          .set({ status: sent ? "sent" : "failed", sentAt: sent ? new Date() : null })
          .where(eq(scheduledMessagesTable.id, msg.id));
      }
    }
  } catch {}
}, 60000);

export default router;
