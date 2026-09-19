import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { botSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const rows = await db.select().from(botSettingsTable).where(eq(botSettingsTable.userId, userId));
  if (!rows[0]) {
    const [defaults] = await db.insert(botSettingsTable).values({ userId }).returning();
    res.json(defaults); return;
  }
  res.json(rows[0]);
});

router.put("/", async (req: Request, res: Response) => {
  const userId = String(req.user!.id);
  const { welcomeMessage, awayMessage, autoReplyEnabled, prefix, timezone, language, notifyOnNewContact, blockUnknown } = req.body;

  const existing = await db.select().from(botSettingsTable).where(eq(botSettingsTable.userId, userId));
  if (!existing[0]) {
    await db.insert(botSettingsTable).values({ userId });
  }

  const [updated] = await db.update(botSettingsTable).set({
    ...(welcomeMessage !== undefined && { welcomeMessage: String(welcomeMessage) }),
    ...(awayMessage !== undefined && { awayMessage: String(awayMessage) }),
    ...(autoReplyEnabled !== undefined && { autoReplyEnabled: Boolean(autoReplyEnabled) }),
    ...(prefix !== undefined && { prefix: String(prefix).slice(0, 10) }),
    ...(timezone !== undefined && { timezone: String(timezone) }),
    ...(language !== undefined && { language: String(language) }),
    ...(notifyOnNewContact !== undefined && { notifyOnNewContact: Boolean(notifyOnNewContact) }),
    ...(blockUnknown !== undefined && { blockUnknown: Boolean(blockUnknown) }),
    updatedAt: new Date(),
  }).where(eq(botSettingsTable.userId, userId)).returning();

  res.json(updated);
});

export default router;
