import type { PlayerRef, TeamId } from "./match";
import { inningsInRound } from "./progress";
import type { Innings, MatchState } from "./state";

// Who may bat, bowl or field. Each check returns the reason a player can't, or
// null if they can, so screens can explain it.

export const whyNotInTeam = (
  state: MatchState,
  team: TeamId,
  player: PlayerRef,
): string | null => {
  if (!player.id || !player.name.trim()) return "Enter a player name.";
  if (state.players[team].some(({ id }) => id === player.id)) return null;

  const opponents = state.players[team === "teamA" ? "teamB" : "teamA"];
  if (opponents.some(({ id }) => id === player.id)) {
    return `${player.name} is in the other team.`;
  }
  const size = state.match.rules.playersPerSide;
  if (state.players[team].length >= size) {
    return `This team already has ${size} players.`;
  }
  return null;
};

// ---------- Batting ----------

/** Batters out in an earlier Super Over, unless too few would be left. */
const outInEarlierSuperOvers = (
  state: MatchState,
  team: TeamId,
  round: number,
): Set<string> => {
  const out = new Set(
    state.innings
      .filter(
        (innings) =>
          innings.round > 0 &&
          innings.round < round &&
          innings.battingTeam === team,
      )
      .flatMap((innings) => innings.batters)
      .filter((batter) => batter.status === "out")
      .map((batter) => batter.player.id),
  );
  const size = state.match.rules.playersPerSide;
  return size - out.size < Math.min(3, size) ? new Set() : out;
};

export const whyCannotBat = (
  state: MatchState,
  team: TeamId,
  round: number,
  innings: Innings | null,
  player: PlayerRef,
): string | null => {
  const already = innings?.batters.find(({ player: p }) => p.id === player.id);
  if (already?.status === "batting") return `${player.name} is already batting.`;
  if (already?.status === "out") return `${player.name} is already out.`;
  if (outInEarlierSuperOvers(state, team, round).has(player.id)) {
    return `${player.name} was out in an earlier Super Over.`;
  }
  return whyNotInTeam(state, team, player);
};

/** Is there anyone left, named or not, who could come in? */
export const canSendBatter = (state: MatchState, innings: Innings): boolean => {
  const ineligible = outInEarlierSuperOvers(
    state,
    innings.battingTeam,
    innings.round,
  );
  const available = state.match.rules.playersPerSide - ineligible.size;
  return (
    innings.batters.length < available ||
    innings.batters.some(
      ({ status }) => status === "retiredHurt" || status === "retiredOut",
    )
  );
};

// ---------- Bowling ----------

const previousSuperOverBowlers = (
  state: MatchState,
  team: TeamId,
  round: number,
): string[] =>
  round < 2
    ? []
    : inningsInRound(state, round - 1)
        .filter((innings) => innings.bowlingTeam === team)
        .flatMap((innings) => innings.overs)
        .flatMap((over) => over.bowlerIds);

/** `overIndex` is the over they would bowl in, counting from 0. */
export const whyCannotBowl = (
  state: MatchState,
  team: TeamId,
  round: number,
  innings: Innings | null,
  overIndex: number,
  player: PlayerRef,
): string | null => {
  if (innings?.overs[overIndex]?.bowlerIds.includes(player.id)) {
    return `${player.name} has already bowled in this over.`;
  }

  const lastOver = innings?.overs[overIndex - 1]?.bowlerIds ?? [];
  const lastSuperOver = previousSuperOverBowlers(state, team, round);
  const whyBarred = ({ id, name }: PlayerRef): string | null => {
    if (lastOver.includes(id)) return `${name} bowled in the last over.`;
    if (lastSuperOver.includes(id)) return `${name} bowled the last Super Over.`;
    return null;
  };

  const limit = round === 0 ? state.maxOversPerBowler : null;
  const whyOverLimit = ({ id, name }: PlayerRef): string | null => {
    const bowler = innings?.bowlers.find((b) => b.player.id === id);
    return limit !== null && bowler && bowler.oversTowardsLimit >= limit
      ? `${name} has bowled the maximum of ${limit} overs.`
      : null;
  };

  // If the rules leave nobody, play must still go on: first the limit is
  // lifted, then the rest. Unnamed players can always bowl.
  const inThisOver = innings?.overs[overIndex]?.bowlerIds ?? [];
  const others = state.players[team].filter(({ id }) => !inThisOver.includes(id));
  const everyoneNamed =
    state.players[team].length >= state.match.rules.playersPerSide;
  const nobodyLeft = (...checks: ((p: PlayerRef) => string | null)[]) =>
    everyoneNamed && others.every((p) => checks.some((check) => check(p)));

  const barred = nobodyLeft(whyBarred) ? null : whyBarred(player);
  const overLimit = nobodyLeft(whyBarred, whyOverLimit)
    ? null
    : whyOverLimit(player);
  return barred ?? overLimit ?? whyNotInTeam(state, team, player);
};
