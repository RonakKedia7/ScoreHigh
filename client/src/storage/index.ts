import { openDatabase } from "./database";
import { createMatchRepository, type MatchRepository } from "./matchRepository";
import { createShareRepository, type ShareRepository } from "./shareRepository";

export type { MatchListItem, SavedMatch } from "./matchRepository";

type Repositories = { matches: MatchRepository; shares: ShareRepository };
let repositories: Repositories | null = null;

/** Opens the database on first use. Throws if it can't be opened. */
const getRepositories = (): Repositories => {
  if (!repositories) {
    const db = openDatabase();
    repositories = {
      matches: createMatchRepository(db),
      shares: createShareRepository(db),
    };
  }
  return repositories;
};

export const getMatchRepository = () => getRepositories().matches;
export const getShareRepository = () => getRepositories().shares;
