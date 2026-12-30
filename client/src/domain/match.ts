/** Match setup. Fixed when the match starts. See docs/scoring-rules.md. */

export type TeamId = "teamA" | "teamB";

/** Names are entered as play goes on, so events carry both id and name. */
export type PlayerRef = {
  id: string;
  name: string;
};

export type ExtraDeliveryRules = {
  /** When false, this kind of delivery cannot be recorded in the match. */
  enabled: boolean;
  /** Runs awarded for the delivery itself. The Laws award 1. */
  penaltyRuns: number;
  /** House rule. Under the Laws the ball is bowled again. */
  countsAsBall: boolean;
};

export type MatchRules = {
  oversPerInnings: number;
  playersPerSide: number;
  wide: ExtraDeliveryRules;
  noBall: ExtraDeliveryRules;
  freeHitAfterNoBall: boolean;
  lastManStands: boolean;
  /** null means no limit, as in the Laws. */
  maxOversPerBowler: number | null;
};

/** Every default follows the MCC Laws. The scorer enters the overs. */
export const LAWS_DEFAULT_RULES: Omit<MatchRules, "oversPerInnings"> = {
  playersPerSide: 11,
  wide: { enabled: true, penaltyRuns: 1, countsAsBall: false },
  noBall: { enabled: true, penaltyRuns: 1, countsAsBall: false },
  freeHitAfterNoBall: false,
  lastManStands: false,
  maxOversPerBowler: null,
};

export type Match = {
  id: string;
  createdAt: string;
  teams: Record<TeamId, { name: string }>;
  toss: { wonBy: TeamId; decision: "bat" | "bowl" };
  rules: MatchRules;
};
