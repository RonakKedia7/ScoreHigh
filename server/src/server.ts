import { createServer } from "node:http";
import type { Pool } from "pg";
import { buildApp, type AppOptions } from "./app";
import { announceTo, createLiveServer, serveViewers } from "./live/liveServer";
import { createMatchService } from "./services/matchService";

type ServerOptions = Omit<AppOptions, "matches"> & { pool: Pool };

/** Express for requests and Socket.IO for viewers, on one port. */
export const buildServer = ({ pool, ...options }: ServerOptions) => {
  const io = createLiveServer();
  const matches = createMatchService(pool, announceTo(io));
  const http = createServer(buildApp({ matches, ...options }));
  io.attach(http);
  serveViewers(io, matches);
  return {
    http,
    /** Finishes the requests in hand. Viewers reconnect by themselves. */
    close: () => io.close(),
  };
};
