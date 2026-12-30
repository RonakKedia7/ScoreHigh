import express, { Router } from "express";
import type { MatchController } from "../controllers/matchController";
import { limitTo } from "../middleware/rateLimit";

/** Requests a minute from one address. */
export type Limits = { share: number; upload: number; read: number };

export const createMatchRoutes = (
  controller: MatchController,
  limits: Limits,
) => {
  const router = Router();
  // Runs after the limits, so requests over them aren't read. It has room for
  // MAX_EVENTS.
  const readBody = express.json({ limit: "2mb" });
  const uploads = limitTo(limits.upload);

  router.get("/:shareId", limitTo(limits.read), controller.read);
  router.put("/:shareId", limitTo(limits.share), readBody, controller.share);
  router.post("/:shareId/events", uploads, readBody, controller.upload);
  router.delete("/:shareId", uploads, controller.remove);
  return router;
};
