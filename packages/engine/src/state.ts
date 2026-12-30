import type { Delivery, Fielder, RecordedDismissal } from "./events";
import type { Match, PlayerRef, TeamId } from "./match";

/**
 * Match state calculated from the events. It is never stored or edited
 * directly: replay the events to get it.
 */
export type MatchState = {
  match: Match;
  /** Starts at the match setting and drops if rain cuts the overs. */
  oversPerInnings: number;
  maxOversPerBowler: number | null;
  /** Everyone named so far, except substitutes. */
  players: Record<TeamId, PlayerRef[]>;
  innings: Innings[];
  /** Penalty runs for a side that has not batted yet in this round. */
  pendingPenalties: Record<TeamId, number>;
  /** Super Overs the scorer has asked for. */
  superOvers: number;
  tieAccepted: boolean;
  endedEarly: EarlyEnding | null;
};

export type EarlyEnding =
  | { how: "noResult"; note: string }
  | { how: "conceded" | "awarded"; winner: TeamId };

export type Innings = {
  /** 0 is the match itself, 1 is the first Super Over, and so on. */
  round: number;
  battingTeam: TeamId;
  bowlingTeam: TeamId;
  maxOvers: number;
  maxWickets: number;
  runs: number;
  wickets: number;
  /** Balls that count in the over. */
  balls: number;
  extras: Extras;
  batters: BatterInnings[];
  bowlers: BowlerInnings[];
  overs: Over[];
  fallOfWickets: FallOfWicket[];
  partnership: Partnership;
  /** The total each time it could change, for the charts. */
  timeline: TimelinePoint[];
  /** Null while a new batter is awaited, or with last man stands. */
  strikerId: string | null;
  nonStrikerId: string | null;
  /** Last man stands: one batter is left and always faces. */
  battingAlone: boolean;
  freeHit: boolean;
  closed: "noBatterAvailable" | "declared" | null;
  /** Penalty runs added once the innings was over (Law 41.17.2). */
  penaltiesAfterEnd: number;
};

export type Extras = {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  penalties: number;
};

export type BatterInnings = {
  player: PlayerRef;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  status: "batting" | "retiredHurt" | "retiredOut" | "out";
  dismissal: Dismissal | null;
};

export type Dismissal = {
  how: RecordedDismissal;
  bowler: PlayerRef;
  fielders: Fielder[];
};

export type BowlerInnings = {
  player: PlayerRef;
  balls: number;
  runs: number;
  wickets: number;
  maidens: number;
  /** Overs bowled in, where part of an over counts as one. */
  oversTowardsLimit: number;
};

export type Over = {
  /** Usually one bowler. The last is bowling now. */
  bowlerIds: string[];
  balls: number;
  bowlerRuns: number;
  deliveries: ScoredDelivery[];
};

export type ScoredDelivery = {
  delivery: Delivery;
  bowlerId: string;
  strikerId: string;
  /** Everything the ball added to the total. */
  runs: number;
  countedInOver: boolean;
  wicket: boolean;
  freeHit: boolean;
};

export type FallOfWicket = {
  batter: PlayerRef;
  runs: number;
  balls: number;
  /** The over it fell in, from 1. */
  over: number;
  partnership: Partnership;
};

export type Partnership = {
  runs: number;
  balls: number;
  /**
   * Usually two. More if someone retired hurt, because that ends no
   * partnership, and one with last man stands.
   */
  batterIds: string[];
};

/** The innings total after a ball or penalty runs. */
export type TimelinePoint = {
  /** The over it happened in, from 1. */
  over: number;
  balls: number;
  runs: number;
};

export const otherTeam = (team: TeamId): TeamId =>
  team === "teamA" ? "teamB" : "teamA";

export const createState = (match: Match): MatchState => ({
  match,
  oversPerInnings: match.rules.oversPerInnings,
  maxOversPerBowler: match.rules.maxOversPerBowler,
  players: { teamA: [], teamB: [] },
  innings: [],
  pendingPenalties: { teamA: 0, teamB: 0 },
  superOvers: 0,
  tieAccepted: false,
  endedEarly: null,
});
