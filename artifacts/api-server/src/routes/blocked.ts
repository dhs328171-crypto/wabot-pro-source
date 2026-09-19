import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { blockedContactsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const rows = await db.select().from(blockedContactsTable).where(eq(blockedContactsTable.userId, userId));
  res.json({ blocked: rows });
});

router.post("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const { phoneNumber, name, reason } = req.body;
  if (!phoneNumber) { res.status(400).json({ error: "phoneNumber required" }); return; }
  const [row] = await db.insert(blockedContactsTable).values({
    userId, phoneNumber: String(phoneNumber).trim(),
    name: name ? String(name).trim() : null,
    reason: reason ? String(reason).trim() : null,
  }).returning();
  res.status(201).json(row);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const id = parseInt(String(req.params.id));
  await db.delete(blockedContactsTable)
    .where(and(eq(blockedContactsTable.id, id), eq(blockedContactsTable.userId, userId)));
  res.json({ success: true });
});

export default router;
