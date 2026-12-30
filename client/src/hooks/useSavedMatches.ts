import { replay } from "@scorehigh/engine";
import { getMatchRepository, type MatchListItem } from "@/storage";
import { useSharing } from "@/stores/useSharing";
import { situationText } from "@scorehigh/engine/display";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/** The latest unfinished match, with a line on where it stands. */
export type Featured = { item: MatchListItem; situation: string | null };

type SavedMatches = {
  featured: Featured | null;
  /** Other unfinished matches, latest first. */
  unfinished: MatchListItem[];
  finished: MatchListItem[];
};

const situationOf = (matchId: string): string | null => {
  try {
    const saved = getMatchRepository().load(matchId);
    if (!saved) return null;
    const events = saved.events.map(({ event }) => event);
    return situationText(replay(saved.match, events));
  } catch {
    // Opening the match explains what is wrong with it.
    return null;
  }
};

const read = (): SavedMatches => {
  const matches = getMatchRepository().list();
  const [latest, ...unfinished] = matches.filter(
    ({ summary }) => !summary.finished,
  );
  return {
    featured: latest
      ? { item: latest, situation: situationOf(latest.match.id) }
      : null,
    unfinished,
    finished: matches.filter(({ summary }) => summary.finished),
  };
};

const messageOf = (error: unknown) =>
  `Couldn't read your matches. ${error instanceof Error ? error.message : ""}`;

/** Saved matches, read again each time the screen comes into view. */
export const useSavedMatches = () => {
  /** Null until they have been read. */
  const [matches, setMatches] = useState<SavedMatches | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      setMatches(read());
      setError(null);
    } catch (cause) {
      setError(messageOf(cause));
    }
  }, []);
  useFocusEffect(refresh);

  const remove = (matchId: string) => {
    try {
      getMatchRepository().remove(matchId);
      useSharing.getState().matchChanged(matchId);
      refresh();
    } catch (cause) {
      setError(messageOf(cause));
    }
  };

  return { matches, error, setError, remove };
};
