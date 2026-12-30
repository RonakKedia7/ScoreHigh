import { Server, type Socket } from "socket.io";
import { ApiError } from "../errors/ApiError";
import type { MatchService } from "../services/matchService";
import { parseShareId } from "../validation/requests";
import type {
  ClientToServer,
  LiveUpdate,
  ServerToClient,
  WatchReply,
} from "./protocol";

// Viewers only. The scorer's phone uploads over HTTP, and this passes the
// change on. There is one room for each match.

export type LiveServer = Server<ClientToServer, ServerToClient>;
type Viewer = Socket<ClientToServer, ServerToClient>;

export const createLiveServer = (): LiveServer =>
  new Server({
    // Any website may connect: a link is all it takes to see a match, and
    // there are no cookies to misuse.
    cors: { origin: "*" },
    // Viewers only ever send the ID of a match.
    maxHttpBufferSize: 10_000,
    serveClient: false,
  });

const roomOf = (shareId: string) => `match:${shareId}`;

/** How the service tells viewers what has changed. */
export type Announcer = {
  created: (shareId: string) => void;
  changed: (shareId: string, update: LiveUpdate) => void;
  removed: (shareId: string) => void;
};

export const announceTo = (io: LiveServer): Announcer => ({
  created: (shareId) => io.to(roomOf(shareId)).emit("created"),
  changed: (shareId, update) =>
    io.to(roomOf(shareId)).emit("changed", update),
  removed: (shareId) => io.to(roomOf(shareId)).emit("removed"),
});

/** Each one reads a whole match. A page asks once, then after a lost signal. */
const WATCHES_PER_MINUTE = 30;

const limitWatches = () => {
  let started = 0;
  let count = 0;
  return () => {
    const now = Date.now();
    if (now - started > 60_000) {
      started = now;
      count = 0;
    }
    count += 1;
    return count <= WATCHES_PER_MINUTE;
  };
};

const answer = async (
  viewer: Viewer,
  matches: MatchService,
  value: unknown,
): Promise<WatchReply> => {
  try {
    const shareId = parseShareId(value);
    // Joining before reading, so no change can fall between the two.
    await viewer.join(roomOf(shareId));
    const live = await matches.read(shareId);
    return { ok: true, live };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, code: error.code };
    console.error(error);
    return { ok: false, code: "failed" };
  }
};

export const serveViewers = (io: LiveServer, matches: MatchService) => {
  io.on("connection", (viewer) => {
    const allowed = limitWatches();
    viewer.on("watch", (shareId, reply) => {
      // Anyone can send anything, whatever the types say.
      if (typeof reply !== "function") return;
      if (!allowed()) return reply({ ok: false, code: "tooMany" });
      void answer(viewer, matches, shareId).then(reply);
    });
  });
};
