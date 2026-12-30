import { openDatabase } from "./database";
import { createMatchRepository, type MatchRepository } from "./matchRepository";

export type { MatchListItem, SavedMatch } from "./matchRepository";

let repository: MatchRepository | null = null;

/** Opens the database on first use. Throws if it can't be opened. */
export const getMatchRepository = (): MatchRepository =>
  (repository ??= createMatchRepository(openDatabase()));
