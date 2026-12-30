import type {
  ClientToServer,
  LiveMatch,
  LiveUpdate,
  ServerToClient,
  WatchReply,
} from "@scorehigh/server/live";
import type { Socket } from "socket.io-client";

export type LiveSocket = Socket<ServerToClient, ClientToServer>;

export type LiveView = {
  /** "found" from the first score on, also while the connection is lost. */
  status: "loading" | "found" | "notFound" | "removed";
  live: LiveMatch | null;
  /** Null until the first connection. */
  connected: boolean | null;
};

export const LOADING: LiveView = {
  status: "loading",
  live: null,
  connected: null,
};

/** Null if the update doesn't follow what the page has. */
export const applyUpdate = (
  live: LiveMatch,
  { previous, revision, after, events, updatedAt }: LiveUpdate,
): LiveMatch | null => {
  const keep = after?.sequence ?? 0;
  if (previous !== live.revision) return null;
  if (after && live.events[keep - 1]?.id !== after.id) return null;
  return {
    ...live,
    events: [...live.events.slice(0, keep), ...events],
    revision,
    updatedAt,
  };
};

const ANSWER_WITHIN = 10_000;
const TRY_AGAIN_AFTER = 5_000;

/**
 * Keeps up with one match. It loads the whole match once, then applies each
 * change. If one was missed, it loads the match again.
 */
export const followMatch = (
  socket: LiveSocket,
  shareId: string,
  onChange: (view: LiveView) => void,
  /** What the page already shows. */
  first: LiveView = LOADING,
) => {
  let view = first;
  let loading = false;
  let loadAgain = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const show = (change: Partial<LiveView>) => {
    view = { ...view, ...change };
    onChange(view);
  };

  const receive = (answer: WatchReply) => {
    if (answer.ok) return show({ status: "found", live: answer.live });
    if (answer.code === "notFound" || answer.code === "removed") {
      return show({ status: answer.code, live: null });
    }
    // Keeps the score it has, if any.
    retry = setTimeout(load, TRY_AGAIN_AFTER);
  };

  const load = () => {
    clearTimeout(retry);
    if (!socket.connected) return; // Connecting loads it.
    if (loading) {
      loadAgain = true;
      return;
    }
    loading = true;
    loadAgain = false;
    socket
      .timeout(ANSWER_WITHIN)
      .emit("watch", shareId, (error: Error | null, answer: WatchReply) => {
        loading = false;
        if (closed) return;
        if (error) {
          // A phone that has slept can hold on to a dead connection.
          if (socket.connected) socket.disconnect().connect();
          return;
        }
        receive(answer);
        if (loadAgain) load();
      });
  };

  let closed = false;
  const listeners = {
    connect: () => {
      show({ connected: true });
      load();
    },
    disconnect: (reason: string) => {
      show({ connected: false });
      // The one case in which Socket.IO doesn't reconnect by itself.
      if (reason === "io server disconnect") socket.connect();
    },
    created: load,
    changed: (update: LiveUpdate) => {
      // Not while loading: the answer may be older or newer than this.
      const next = !loading && view.live && applyUpdate(view.live, update);
      if (next) show({ live: next });
      else load();
    },
    removed: () => show({ status: "removed", live: null }),
  };
  socket.on("connect", listeners.connect);
  socket.on("disconnect", listeners.disconnect);
  socket.on("created", listeners.created);
  socket.on("changed", listeners.changed);
  socket.on("removed", listeners.removed);
  if (socket.connected) listeners.connect();
  else socket.connect();

  return {
    /** For when the page comes back into view. */
    refresh: load,
    stop: () => {
      closed = true;
      clearTimeout(retry);
      socket.off("connect", listeners.connect);
      socket.off("disconnect", listeners.disconnect);
      socket.off("created", listeners.created);
      socket.off("changed", listeners.changed);
      socket.off("removed", listeners.removed);
      socket.disconnect();
    },
  };
};
