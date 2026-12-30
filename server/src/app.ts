import express from "express";
import morgan from "morgan";
import { createMatchController } from "./controllers/matchController";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { privacyHeaders } from "./middleware/privacyHeaders";
import { createMatchRoutes, type Limits } from "./routes/matchRoutes";
import type { MatchService } from "./services/matchService";

export type AppOptions = {
  matches: MatchService;
  /** Behind a host's proxy, which passes on the visitor's address. */
  trustProxy?: boolean;
  logRequests?: boolean;
  limits?: Limits;
};

/** Phone networks put many people behind one address, so these are generous. */
const LIMITS: Limits = { share: 30, upload: 300, read: 600 };

/** Puts the parts together. Requests go through them from top to bottom. */
export const buildApp = ({
  matches,
  trustProxy = false,
  logRequests = false,
  limits = LIMITS,
}: AppOptions) => {
  const app = express();
  app.set("trust proxy", trustProxy);
  app.disable("x-powered-by");
  app.disable("etag"); // Scores are never cached.

  if (logRequests) app.use(morgan("tiny"));
  app.use(privacyHeaders);

  // Doesn't ask the database, which can then sleep while nobody is here.
  app.get("/health", (_request, response) => {
    response.json({ ok: true });
  });

  const controller = createMatchController(matches);
  app.use("/v1/matches", createMatchRoutes(controller, limits));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
};
