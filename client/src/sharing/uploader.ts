import type { Share, ShareRepository } from "@/storage/shareRepository";
import type { Answer, Server } from "./server";

export type LiveStatus =
  /** Nobody can see it yet. */
  | { type: "starting" }
  | { type: "live" }
  /** It goes on by itself. */
  | { type: "waiting"; for: "internet" | "server" }
  /** It can't go on without a change. The reason is written for the scorer. */
  | { type: "paused"; reason: string };

/** Where the keys are kept, by share ID. */
export type KeyStore = {
  get: (shareId: string) => string | null;
  remove: (shareId: string) => void;
};

type UploaderOptions = {
  shares: ShareRepository;
  keys: KeyStore;
  server: Server;
  /** Something about a share changed. */
  onChange: () => void;
};

const FIRST_RETRY_MS = 2_000;
const LAST_RETRY_MS = 30_000;
/** Repairs in a row before giving up, so a misunderstanding can't go on forever. */
const MAX_REPAIRS = 3;

const NO_KEY = "This phone no longer has the key for this live page.";

/**
 * Copies shared matches to the server. It works from what is saved on the
 * phone, never from memory, so it carries on after a crash. Scoring doesn't
 * wait for it, and nothing that goes wrong here reaches the scorer's keys.
 */
export const createUploader = ({
  shares,
  keys,
  server,
  onChange,
}: UploaderOptions) => {
  /** What is in the way, by share ID. Nothing for a share that is going well. */
  const problems = new Map<string, LiveStatus>();
  /** The revision each paused share was at, to try again once it changes. */
  const pausedAt = new Map<string, number>();
  let running: Promise<void> | null = null;
  let changedMeanwhile = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let retryDelay = FIRST_RETRY_MS;

  const forget = (shareId: string) => {
    shares.forget(shareId);
    keys.remove(shareId);
    problems.delete(shareId);
    pausedAt.delete(shareId);
  };

  const pause = ({ shareId, revision }: Share, reason: string) => {
    problems.set(shareId, { type: "paused", reason });
    pausedAt.set(shareId, revision);
  };

  const isWaiting = (answer: Answer): LiveStatus | null => {
    if (answer.ok) return null;
    if (answer.code === "offline") return { type: "waiting", for: "internet" };
    if (answer.code === "busy") return { type: "waiting", for: "server" };
    return null;
  };

  /** Takes down the page. Returns false if it has to be tried again. */
  const removePage = async ({ shareId }: Share, key: string | null) => {
    if (key !== null) {
      const answer = await server.remove(shareId, key);
      if (isWaiting(answer)) return false;
      // Any other answer means that there is nothing more this phone can do.
    }
    forget(shareId);
    return true;
  };

  /** Brings one match up to date. Returns false if it has to be tried again. */
  const bringUpToDate = async (shareId: string): Promise<boolean> => {
    let repairs = 0;
    for (;;) {
      // Read again each time: the scorer goes on while requests are under way.
      const share = shares.find(shareId);
      if (!share) return true;
      const key = keys.get(shareId);
      if (share.stopped) return removePage(share, key);
      if (share.revision === share.uploadedRevision) {
        problems.delete(shareId);
        return true;
      }
      if (key === null) {
        pause(share, NO_KEY);
        return true;
      }

      let answer: Answer;
      if (share.uploadedRevision === null) {
        const match = shares.matchSetup(share.matchId);
        if (!match) return true;
        answer = await server.share(shareId, key, match);
        if (answer.ok) shares.markCreated(shareId);
      } else {
        const upload = shares.nextUpload(shareId);
        if (!upload) return true;
        answer = await server.upload(shareId, key, upload);
        if (answer.ok) shares.markUploaded(shareId, upload);
      }
      if (answer.ok) {
        problems.delete(shareId);
        onChange();
        continue;
      }

      const waiting = isWaiting(answer);
      if (waiting) {
        problems.set(shareId, waiting);
        return false;
      }
      if (answer.code === "removed") {
        forget(shareId);
        return true;
      }
      repairs += 1;
      const repairable = ["stale", "outOfStep", "notFound"];
      if (repairs > MAX_REPAIRS || !repairable.includes(answer.code)) {
        pause(share, answer.message);
        return true;
      }
      if (answer.code === "notFound") shares.markUnknown(shareId);
      else shares.sendAllAgain(shareId, answer.revision);
    }
  };

  const needsWork = ({ shareId, revision, uploadedRevision, stopped }: Share) =>
    stopped ||
    (revision !== uploadedRevision && pausedAt.get(shareId) !== revision);

  const work = async () => {
    do {
      changedMeanwhile = false;
      let allDone = true;
      let blocked: LiveStatus = { type: "waiting", for: "internet" };
      for (const { shareId } of shares.list().filter(needsWork)) {
        if (!allDone) {
          // The first one has just found out that there is no connection.
          problems.set(shareId, blocked);
          continue;
        }
        allDone = await bringUpToDate(shareId);
        if (!allDone) blocked = problems.get(shareId) ?? blocked;
        onChange();
      }
      if (allDone) retryDelay = FIRST_RETRY_MS;
      else if (!changedMeanwhile) {
        retry = setTimeout(run, retryDelay);
        retryDelay = Math.min(retryDelay * 2, LAST_RETRY_MS);
      }
    } while (changedMeanwhile);
  };

  /** Starts now, or goes round once more if it is already busy. */
  const run = (): Promise<void> => {
    clearTimeout(retry);
    changedMeanwhile = true;
    running ??= work()
      .catch((error) => {
        // Such as a full disk. The matches are safe, so only sharing waits.
        changedMeanwhile = false;
        console.error("Couldn't upload shared matches", error);
        retry = setTimeout(run, LAST_RETRY_MS);
      })
      .finally(() => {
        running = null;
        onChange();
        // Something changed in the moment that it was finishing.
        if (changedMeanwhile) void run();
      });
    return running;
  };

  return {
    /** After every change to a match. Doesn't need to be waited for. */
    run,

    /** The app is open again, so everything gets another chance. */
    wake: () => {
      pausedAt.clear();
      retryDelay = FIRST_RETRY_MS;
      return run();
    },

    stop: () => clearTimeout(retry),

    statusOf: ({ shareId, uploadedRevision }: Share): LiveStatus =>
      problems.get(shareId) ?? {
        type: uploadedRevision ? "live" : "starting",
      },
  };
};

export type Uploader = ReturnType<typeof createUploader>;
