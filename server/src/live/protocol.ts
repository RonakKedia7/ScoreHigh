import type { Match } from "@scorehigh/engine";
import type { ErrorCode } from "../errors/ApiError";
import type { SharedEvent, Upload } from "../validation/requests";

// What the server and the web page say to each other over Socket.IO. The web
// page imports these types, so the two can't drift apart.

/** Everything the page needs to show a match. */
export type LiveMatch = {
  match: Match;
  events: SharedEvent[];
  /** Goes up with every change, undo included. */
  revision: number;
  updatedAt: string;
};

/** "Keep everything up to `after`, then add these events", like an upload. */
export type LiveUpdate = Upload & {
  /** The revision this follows. A page with another one has missed something. */
  previous: number;
  updatedAt: string;
};

export type WatchReply =
  | { ok: true; live: LiveMatch }
  | { ok: false; code: ErrorCode | "tooMany" | "failed" };

export type ClientToServer = {
  /** Asks for a match, and for its changes from now on. */
  watch: (shareId: string, reply: (answer: WatchReply) => void) => void;
};

export type ServerToClient = {
  /** The scorer's phone has just reached the server for the first time. */
  created: () => void;
  changed: (update: LiveUpdate) => void;
  /** The scorer stopped sharing. */
  removed: () => void;
};
