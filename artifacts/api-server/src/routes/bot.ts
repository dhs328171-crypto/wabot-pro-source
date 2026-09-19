import { Router, type IRouter } from "express";
import { getBotStatus, startBotConnection, disconnectBot, getQRCode } from "../lib/whatsappService.js";

const router: IRouter = Router();

router.get("/status", async (req, res) => {
  const userId = req.user!.id;
  const status = getBotStatus(userId);
  res.json(status);
});

router.post("/connect", async (req, res) => {
  const userId = req.user!.id;
  const result = await startBotConnection(userId, true);
  res.json(result);
});

router.post("/disconnect", async (req, res) => {
  const userId = req.user!.id;
  await disconnectBot(userId);
  res.json({ success: true, message: "Bot disconnected successfully" });
});

router.get("/qr", (req, res) => {
  const userId = req.user!.id;
  const qr = getQRCode(userId);
  res.json({ qr });
});

export default router;
