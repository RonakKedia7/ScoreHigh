import {
  formatOvers,
  inningsInPlay,
  replay,
  resultText,
  type MatchState,
} from "@scorehigh/engine";
import type { LiveMatch } from "@scorehigh/server/live";

/** Null if the server has a kind of ball that this page is too old for. */
export const replayLive = ({ match, events }: LiveMatch): MatchState | null => {
  try {
    return replay(match, events.map(({ event }) => event));
  } catch (error) {
    console.error("Couldn't work out the score", error);
    return null;
  }
};

/** For the browser's tab: "142/3 (12.4) Riverside Falcons", or the result. */
export const scoreTitle = (state: MatchState): string => {
  const { teamA, teamB } = state.match.teams;
  const innings = inningsInPlay(state);
  if (!innings) return resultText(state) ?? `${teamA.name} vs ${teamB.name}`;
  const { runs, wickets, balls, battingTeam } = innings;
  return `${runs}/${wickets} (${formatOvers(balls)}) ${state.match.teams[battingTeam].name}`;
};
