import type { Express } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import botRouter from "./bot.js";
import messagesRouter from "./messages.js";
import commandsRouter from "./commands.js";
import contactsRouter from "./contacts.js";
import statsRouter from "./stats.js";
import subscriptionRouter from "./subscription.js";
import templatesRouter from "./templates.js";
import schedulerRouter from "./scheduler.js";
import broadcastRouter from "./broadcast.js";
import blockedRouter from "./blocked.js";
import botSettingsRouter from "./botSettings.js";
import adminRouter from "./admin.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

export function registerRoutes(app: Express) {
  app.use("/api/healthz", healthRouter);
  app.use("/api", authRouter);
  // Protected routes
  app.use("/api/bot", requireAuth, botRouter);
  app.use("/api/messages", requireAuth, messagesRouter);
  app.use("/api/commands", requireAuth, commandsRouter);
  app.use("/api/contacts", requireAuth, contactsRouter);
  app.use("/api/stats", requireAuth, statsRouter);
  app.use("/api/subscription", requireAuth, subscriptionRouter);
  app.use("/api/templates", requireAuth, templatesRouter);
  app.use("/api/scheduler", requireAuth, schedulerRouter);
  app.use("/api/broadcast", requireAuth, broadcastRouter);
  app.use("/api/blocked", requireAuth, blockedRouter);
  app.use("/api/bot-settings", requireAuth, botSettingsRouter);
  app.use("/api/admin", adminRouter);
}
