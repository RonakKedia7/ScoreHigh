import { currentInnings, type Innings, type MatchState } from "@scorehigh/engine";
import { useMatchStore } from "@/stores/useMatchStore";

/** The open match and its latest innings, or null if there isn't one. */
export const useOpenInnings = (): {
  state: MatchState;
  innings: Innings;
} | null => {
  const state = useMatchStore((s) => s.current?.state);
  const innings = state && currentInnings(state);
  return innings ? { state, innings } : null;
};

export const batterName = (innings: Innings, id: string | null): string =>
  innings.batters.find(({ player }) => player.id === id)?.player.name ?? "";
