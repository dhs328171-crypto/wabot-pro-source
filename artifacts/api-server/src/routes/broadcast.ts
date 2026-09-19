import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { broadcastListsTable, broadcastMembersTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { sendWhatsAppMessage } from "../lib/whatsappService.js";

const router: IRouter = Router();

router.get("/lists", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const lists = await db.select().from(broadcastListsTable).where(eq(broadcastListsTable.userId, userId));
  res.json({ lists });
});

router.post("/lists", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const { name, description } = req.body;
  if (!name) { res.status(400).json({ error: "name required" }); return; }
  const [list] = await db.insert(broadcastListsTable).values({
    userId, name: String(name).trim(), description: description ? String(description).trim() : null,
  }).returning();
  res.status(201).json(list);
});

router.delete("/lists/:id", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const id = parseInt(String(req.params.id));
  await db.delete(broadcastMembersTable).where(eq(broadcastMembersTable.listId, id));
  await db.delete(broadcastListsTable).where(and(eq(broadcastListsTable.id, id), eq(broadcastListsTable.userId, userId)));
  res.json({ success: true });
});

router.get("/lists/:id/members", async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  const members = await db.select().from(broadcastMembersTable).where(eq(broadcastMembersTable.listId, id));
  res.json({ members });
});

router.post("/lists/:id/members", async (req: Request, res: Response) => {
  const listId = parseInt(String(req.params.id));
  const { phoneNumber, name } = req.body;
  if (!phoneNumber) { res.status(400).json({ error: "phoneNumber required" }); return; }
  const [member] = await db.insert(broadcastMembersTable).values({
    listId, phoneNumber: String(phoneNumber).trim(), name: name ? String(name).trim() : null,
  }).returning();
  await db.update(broadcastListsTable)
    .set({ memberCount: sql`${broadcastListsTable.memberCount} + 1`, updatedAt: new Date() })
    .where(eq(broadcastListsTable.id, listId));
  res.status(201).json(member);
});

router.delete("/lists/:listId/members/:memberId", async (req: Request, res: Response) => {
  const listId = parseInt(String(req.params.listId));
  const memberId = parseInt(String(req.params.memberId));
  await db.delete(broadcastMembersTable)
    .where(and(eq(broadcastMembersTable.id, memberId), eq(broadcastMembersTable.listId, listId)));
  await db.update(broadcastListsTable)
    .set({ memberCount: sql`GREATEST(${broadcastListsTable.memberCount} - 1, 0)`, updatedAt: new Date() })
    .where(eq(broadcastListsTable.id, listId));
  res.json({ success: true });
});

router.post("/lists/:id/send", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const listId = parseInt(String(req.params.id));
  const { message } = req.body;
  if (!message) { res.status(400).json({ error: "message required" }); return; }

  const members = await db.select().from(broadcastMembersTable).where(eq(broadcastMembersTable.listId, listId));
  if (!members.length) { res.status(400).json({ error: "No members in this list" }); return; }

  let sent = 0, failed = 0;
  for (const m of members) {
    const ok = await sendWhatsAppMessage(userId, m.phoneNumber, String(message));
    if (ok) sent++; else failed++;
    await new Promise(r => setTimeout(r, 300));
  }
  res.json({ success: true, sent, failed, total: members.length });
});

export default router;
