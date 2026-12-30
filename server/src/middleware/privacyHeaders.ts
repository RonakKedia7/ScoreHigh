import type { RequestHandler } from "express";

/** Matches have people's names in them, so nobody keeps or lists copies. */
export const privacyHeaders: RequestHandler = (_request, response, next) => {
  response.set({
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
    "X-Content-Type-Options": "nosniff",
  });
  next();
};
