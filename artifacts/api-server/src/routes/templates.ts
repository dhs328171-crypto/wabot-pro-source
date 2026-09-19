import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { templatesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const rows = await db.select().from(templatesTable).where(eq(templatesTable.userId, userId));
  res.json({ templates: rows });
});

router.post("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const { name, content, category } = req.body;
  if (!name || !content) { res.status(400).json({ error: "name and content required" }); return; }
  const [row] = await db.insert(templatesTable).values({
    userId, name: String(name).trim(), content: String(content).trim(),
    category: String(category || "general").trim(),
  }).returning();
  res.status(201).json(row);
});

router.put("/:id", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const id = parseInt(String(req.params.id));
  const { name, content, category } = req.body;
  const [row] = await db.update(templatesTable)
    .set({ name: String(name).trim(), content: String(content).trim(), category: String(category || "general").trim(), updatedAt: new Date() })
    .where(and(eq(templatesTable.id, id), eq(templatesTable.userId, userId)))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.delete("/:id", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const id = parseInt(String(req.params.id));
  await db.delete(templatesTable).where(and(eq(templatesTable.id, id), eq(templatesTable.userId, userId)));
  res.json({ success: true });
});

export default router;
