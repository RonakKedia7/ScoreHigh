import type { LiveMatch } from "@scorehigh/server/live";
import { cache } from "react";
import { LOADING, type LiveView } from "./followMatch";
import { serverUrl } from "./serverUrl";

/** Rather an empty page now than a full one after the server has woken up. */
const WAIT_FOR = 3_000;

/**
 * The match as it is now, for the first page. If the server doesn't answer, the
 * browser goes on trying. Cached for one visit, as the title needs it too.
 */
export const loadMatch = cache(async (shareId: string): Promise<LiveView> => {
  try {
    const response = await fetch(
      `${serverUrl()}/v1/matches/${encodeURIComponent(shareId)}`,
      { cache: "no-store", signal: AbortSignal.timeout(WAIT_FOR) },
    );
    if (response.status === 404) return { ...LOADING, status: "notFound" };
    if (response.status === 410) return { ...LOADING, status: "removed" };
    if (!response.ok) return LOADING;
    const live = (await response.json()) as LiveMatch;
    return { ...LOADING, status: "found", live };
  } catch {
    return LOADING;
  }
});
