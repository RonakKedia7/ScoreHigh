import { rateLimit } from "express-rate-limit";

export const limitTo = (requestsPerMinute: number) =>
  rateLimit({
    windowMs: 60_000,
    limit: requestsPerMinute,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: "tooMany", message: "Too many requests. Wait a minute." },
    // It warns that a visitor could make up an address to avoid the limit. That
    // is better than guessing the host's proxies wrong and limiting everyone
    // together. The limit only guards against overload; the key guards matches.
    validate: { trustProxy: false },
  });
