import { Router, type IRouter } from "express";
import { db, commandsTable } from "@workspace/db";
import { CreateCommandBody, UpdateCommandParams, UpdateCommandBody } from "@workspace/api-zod";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const userId = req.user!.id;
  const commands = await db.select().from(commandsTable).where(eq(commandsTable.userId, userId));
  res.json({ commands: commands.map(c => ({ ...c, createdAt: c.createdAt.toISOString() })) });
});

router.post("/", async (req, res) => {
  const userId = req.user!.id;
  const body = CreateCommandBody.parse(req.body);
  const [created] = await db.insert(commandsTable).values({
    userId,
    trigger: body.trigger,
    response: body.response,
    description: body.description,
    isActive: body.isActive ?? true,
  }).returning();

  res.status(201).json({ ...created, createdAt: created.createdAt.toISOString() });
});

router.put("/:id", async (req, res) => {
  const userId = req.user!.id;
  const { id } = UpdateCommandParams.parse(req.params);
  const body = UpdateCommandBody.parse(req.body);

  const [updated] = await db.update(commandsTable)
    .set({ trigger: body.trigger, response: body.response, description: body.description, isActive: body.isActive ?? true })
    .where(and(eq(commandsTable.id, id), eq(commandsTable.userId, userId)))
    .returning();

  res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
});

router.delete("/:id", async (req, res) => {
  const userId = req.user!.id;
  const { id } = UpdateCommandParams.parse(req.params);
  await db.delete(commandsTable).where(and(eq(commandsTable.id, id), eq(commandsTable.userId, userId)));
  res.json({ success: true, message: "Command deleted" });
});

export default router;
