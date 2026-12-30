import { CAN_SHARE, SERVER_URL } from "@/sharing/config";
import { createShareKey, phoneKeys } from "@/sharing/keys";
import { createServer } from "@/sharing/server";
import {
  createUploader,
  type LiveStatus,
  type Uploader,
} from "@/sharing/uploader";
import { getShareRepository } from "@/storage";
import { create } from "zustand";

export type LiveShare = { shareId: string; status: LiveStatus };

type Sharing = {
  /** False in a build that has no server. */
  available: boolean;
  /** The shared matches, by match ID. */
  byMatch: Record<string, LiveShare | undefined>;
  /** Returns why it can't, or null once it is under way. */
  share: (matchId: string) => string | null;
  /** The page goes as soon as there is a connection. */
  stop: (matchId: string) => string | null;
  /** After a match is changed or deleted. */
  matchChanged: (matchId: string) => void;
  /** When the app opens or comes back. */
  wake: () => void;
};

export const useSharing = create<Sharing>((set, get) => {
  let uploader: Uploader | null = null;

  const refresh = () => {
    if (!uploader) return;
    const byMatch: Sharing["byMatch"] = {};
    for (const share of getShareRepository().list()) {
      if (share.stopped) continue;
      const { shareId, matchId } = share;
      byMatch[matchId] = { shareId, status: uploader.statusOf(share) };
    }
    set({ byMatch });
  };

  const getUploader = (): Uploader | null => {
    if (!SERVER_URL) return null;
    return (uploader ??= createUploader({
      shares: getShareRepository(),
      keys: phoneKeys,
      server: createServer(SERVER_URL),
      onChange: refresh,
    }));
  };

  /** Sharing must never get in the way of scoring, whatever goes wrong. */
  const attempt = (action: string, task: () => void): string | null => {
    try {
      task();
      return null;
    } catch (error) {
      console.error(`Couldn't ${action}`, error);
      return `Couldn't ${action}. Please try again.`;
    }
  };

  return {
    available: CAN_SHARE,
    byMatch: {},

    share: (matchId) =>
      attempt("share the match", () => {
        const { byMatch } = get();
        if (byMatch[matchId]) return;
        // The key first: a match without one could never be uploaded.
        getShareRepository().create(createShareKey(), matchId);
        void getUploader()?.run();
        refresh();
      }),

    stop: (matchId) =>
      attempt("stop sharing", () => {
        getShareRepository().stop(matchId);
        void getUploader()?.run();
        refresh();
      }),

    matchChanged: (matchId) => {
      if (!get().byMatch[matchId]) return;
      attempt("update the live page", () => {
        void getUploader()?.run();
        refresh();
      });
    },

    wake: () => {
      attempt("update the live pages", () => {
        void getUploader()?.wake();
        refresh();
      });
    },
  };
});
