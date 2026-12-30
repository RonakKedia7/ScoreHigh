import type { PlayerRef, TeamId } from "./match";

/**
 * Everything the scorer can record. The ordered list of these events is the
 * only stored truth about a match: scores, statistics, strike and results are
 * all calculated from it.
 *
 * One event is one scorer action, and undo removes the last event.
 * See docs/scoring-rules.md for the rules behind each field.
 */
export type MatchEvent =
  | InningsStarted
  | Delivery
  | BatterIn
  | OverStarted
  | BowlerReplaced
  | BatterRetired
  | DismissedBetweenBalls
  | PenaltyAwarded
  | StrikeCorrected
  | InningsClosed
  | OversReduced
  | TieDecided
  | MatchEndedEarly;

/** Which side bats is worked out from the toss and innings order. */
export type InningsStarted = {
  type: "inningsStarted";
  striker: PlayerRef;
  nonStriker: PlayerRef;
  bowler: PlayerRef;
};

// ---------- Deliveries ----------

export type Runs = {
  /** Runs the batters ran, including any the umpire then calls short. */
  ran: number;
  /** Runs called short by the umpire. Not scored, but the batters did cross. */
  short: number;
  /** Boundary allowance. With `ran` above 0 it came from an overthrow. */
  boundary: 0 | 4 | 6;
};

/** Only runs off the bat can include a boundary 6 (Law 19.7.1). */
export type RunsNotOffBat = Omit<Runs, "boundary"> & { boundary: 0 | 4 };

export type FairDelivery = {
  type: "delivery";
  kind: "fair";
  /** Set when the umpire rules that the ball must be bowled again (17.3.2). */
  mustRebowl: boolean;
} & (
  | (RunsOffBatOrBody & { wicket: RunningWicket | null })
  | { runs: null; wicket: NoRunWicket }
);

/** Runs off a no-ball are credited as usual, on top of the penalty (21.15). */
export type NoBall = {
  type: "delivery";
  kind: "noBall";
} & (
  | (RunsOffBatOrBody & { wicket: RunningWicket | null })
  | { runs: null; wicket: { how: "hitBallTwice" } }
);

/** Every run off a wide is scored as a wide, never to the batter (22.7). */
export type Wide = {
  type: "delivery";
  kind: "wide";
} & (
  | { runs: RunsNotOffBat; wicket: RunningWicket | null }
  | { runs: null; wicket: Stumped | { how: "hitWicket" } }
);

export type Delivery = FairDelivery | NoBall | Wide;

type RunsOffBatOrBody =
  | { runsFrom: "bat"; runs: Runs }
  | { runsFrom: "bye" | "legBye"; runs: RunsNotOffBat };

// ---------- Wickets ----------

export type Fielder = PlayerRef & {
  /** A substitute may field but does not use up a place in the side (24.1). */
  substitute: boolean;
};

export type OutBatter = "striker" | "nonStriker";

export type Stumped = { how: "stumped"; keeper: Fielder };

/** No runs count, except the penalty for a wide or no-ball (18.8). */
export type NoRunWicket =
  | { how: "bowled" }
  | { how: "lbw" }
  | { how: "hitWicket" }
  | { how: "hitBallTwice" }
  /** Caught and bowled when the fielder is the bowler. */
  | { how: "caught"; fielder: Fielder }
  | Stumped
  /** Obstruction that prevents a catch. The striker is always out (37.3.1). */
  | {
      how: "obstructedCatch";
      /** The fielding captain chooses who faces the next ball (37.5.2). */
      nextToFace: "newBatter" | "notOutBatter";
    };

/** Runs completed before the wicket still count (18.8). */
export type RunningWicket = {
  out: OutBatter;
  /** Had the batters crossed on the unfinished run when it happened? */
  crossed: boolean;
} & (
  | {
      how: "runOut";
      /** In the order they handled the ball. Empty if the scorer is unsure. */
      fielders: Fielder[];
    }
  | { how: "obstructingField" }
);

/** How a dismissal is recorded against the batter. */
export type RecordedDismissal =
  | Exclude<NoRunWicket["how"], "obstructedCatch">
  | RunningWicket["how"]
  | "timedOut";

// ---------- Between deliveries ----------

/** A new batter, or a retired batter returning. */
export type BatterIn = { type: "batterIn"; batter: PlayerRef };

export type OverStarted = { type: "overStarted"; bowler: PlayerRef };

/** Only for a bowler who cannot finish the over (17.8). */
export type BowlerReplaced = {
  type: "bowlerReplaced";
  bowler: PlayerRef;
  reason: "injured" | "suspended";
};

export type BatterRetired = {
  type: "batterRetired";
  batter: OutBatter;
  /** "hurt" covers illness, injury and other unavoidable causes (25.4.2). */
  reason: "hurt" | "out";
};

/** Wickets that fall without a ball being bowled. */
export type DismissedBetweenBalls = { type: "dismissedBetweenBalls" } & (
  | { how: "timedOut"; batter: PlayerRef }
  /** The bowler runs out a non-striker who leaves early (38.3). */
  | { how: "runOutNonStriker" }
);

export type PenaltyAwarded = {
  type: "penaltyAwarded";
  /** Always 5 runs (41.17). */
  to: TeamId;
};

/** For umpire decisions about who faces, and for scorer corrections. */
export type StrikeCorrected = { type: "strikeCorrected" };

/** All out, overs bowled and target reached are detected without this. */
export type InningsClosed = {
  type: "inningsClosed";
  /**
   * A side can declare only in the first innings (15.1). With last man stands,
   * "noBatterAvailable" lets a batter who is still in carry on alone.
   */
  reason: "noBatterAvailable" | "declared";
};

/**
 * Time lost to rain or anything else. `overs` is the new number for both sides,
 * so this is only possible before the first innings ends.
 */
export type OversReduced = { type: "oversReduced"; overs: number };

// ---------- Ending the match ----------

export type TieDecided = {
  type: "tieDecided";
  decision: "superOver" | "acceptTie";
};

export type MatchEndedEarly = { type: "matchEndedEarly" } & (
  | { how: "noResult"; note: string }
  /** A side gives up or refuses to play (16.3.1). */
  | { how: "conceded"; by: TeamId }
  | { how: "awarded"; to: TeamId }
);

// ---------- Storage ----------

/** An event as saved. `sequence` starts at 1 and has no gaps. */
export type RecordedEvent = {
  id: string;
  matchId: string;
  sequence: number;
  recordedAt: string;
  event: MatchEvent;
};
