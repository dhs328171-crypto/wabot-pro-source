import { Router, type IRouter } from "express";
import { db, contactsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const userId = req.user!.id;
  const contacts = await db.select().from(contactsTable)
    .where(eq(contactsTable.userId, userId))
    .orderBy(desc(contactsTable.messageCount));

  res.json({
    contacts: contacts.map((c) => ({
      ...c,
      lastSeen: c.lastSeen ? c.lastSeen.toISOString() : null,
    })),
  });
});

export default router;
