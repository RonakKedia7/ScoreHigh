import {
  replay,
  ScoringError,
  summarise,
  tryEvent,
  type Match,
  type MatchEvent,
  type MatchState,
  type RecordedEvent,
} from "@scorehigh/engine";
import { getMatchRepository } from "@/storage";
import { useSharing } from "@/stores/useSharing";
import { newId } from "@/utils/newId";
import { create } from "zustand";

/** `reason` is written for the scorer. */
export type ActionResult =
  | { ok: true }
  /** `ignored` marks a double tap, which isn't worth showing. */
  | { ok: false; reason: string; ignored?: boolean };

type OpenMatch = { events: RecordedEvent[]; state: MatchState };

type MatchStore = {
  /** The match being scored. Everything in it is already saved. */
  current: OpenMatch | null;
  startMatch: (setup: Omit<Match, "id" | "createdAt">) => ActionResult;
  openMatch: (id: string) => ActionResult;
  record: (event: MatchEvent) => ActionResult;
  undo: () => ActionResult;
  closeMatch: () => void;
};

/** The same action again this soon is an accidental double tap. */
const DOUBLE_TAP_MS = 300;

const OK: ActionResult = { ok: true };
const fail = (reason: string): ActionResult => ({ ok: false, reason });
const NO_MATCH = fail("Open a match first.");
const DOUBLE_TAP: ActionResult = {
  ok: false,
  reason: "Ignored a double tap.",
  ignored: true,
};

const failedTo = (action: string, error: unknown): ActionResult => {
  if (error instanceof ScoringError) return fail(error.message);
  console.error(`Couldn't ${action}`, error);
  const detail = error instanceof Error ? ` ${error.message}` : "";
  return fail(`Couldn't ${action}.${detail}`);
};

const eventsOf = (events: RecordedEvent[]) => events.map(({ event }) => event);

export const useMatchStore = create<MatchStore>((set, get) => {
  let lastAction = { key: "", at: 0 };

  const isDoubleTap = (key: string) => {
    const at = Date.now();
    const elapsed = at - lastAction.at;
    const repeated =
      key === lastAction.key && elapsed >= 0 && elapsed < DOUBLE_TAP_MS;
    if (!repeated) lastAction = { key, at };
    return repeated;
  };

  // Every action saves first and updates the screen only if that worked.
  return {
    current: null,

    startMatch: (setup) => {
      const match: Match = {
        ...setup,
        id: newId(),
        createdAt: new Date().toISOString(),
      };
      try {
        const state = replay(match, []);
        getMatchRepository().create(match, summarise(state));
        set({ current: { events: [], state } });
        return OK;
      } catch (error) {
        return failedTo("save the match", error);
      }
    },

    openMatch: (id) => {
      try {
        const saved = getMatchRepository().load(id);
        if (!saved) return fail("This match no longer exists.");
        const { match, events } = saved;
        const state = replay(match, eventsOf(events));
        set({ current: { events, state } });
        return OK;
      } catch (error) {
        return failedTo("open the match", error);
      }
    },

    record: (event) => {
      const { current } = get();
      if (!current) return NO_MATCH;
      const { events, state } = current;
      const { match } = state;
      if (isDoubleTap(`${match.id} ${JSON.stringify(event)}`)) {
        return DOUBLE_TAP;
      }

      const attempt = tryEvent(match, eventsOf(events), event);
      if (!attempt.ok) return attempt;

      const recorded: RecordedEvent = {
        id: newId(),
        matchId: match.id,
        sequence: events.length + 1,
        recordedAt: new Date().toISOString(),
        event,
      };
      try {
        getMatchRepository().append(recorded, summarise(attempt.state));
      } catch (error) {
        lastAction = { key: "", at: 0 }; // let the scorer retry at once
        return failedTo("save that", error);
      }
      set({ current: { events: [...events, recorded], state: attempt.state } });
      useSharing.getState().matchChanged(match.id);
      return OK;
    },

    undo: () => {
      const { current } = get();
      if (!current) return NO_MATCH;
      const { match } = current.state;
      const last = current.events.at(-1);
      if (!last) return fail("There is nothing to undo.");
      if (isDoubleTap(`${match.id} undo`)) return DOUBLE_TAP;

      const events = current.events.slice(0, -1);
      try {
        const state = replay(match, eventsOf(events));
        const at = new Date().toISOString();
        getMatchRepository().removeLast(last, summarise(state), at);
        set({ current: { events, state } });
        useSharing.getState().matchChanged(match.id);
        return OK;
      } catch (error) {
        return failedTo("undo", error);
      }
    },

    closeMatch: () => set({ current: null }),
  };
});
