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
  /** Overs the side batting second must face for a DLS result. */
  minOversForDlsResult: number;
  /** DLS "G50": the average 50-over score at this level of cricket. */
  dlsAverageScore: number;
};

/** MCC Laws, except free hits, which follow limited-overs cricket. */
export const DEFAULT_RULES: Omit<
  MatchRules,
  "oversPerInnings" | "minOversForDlsResult"
> = {
  playersPerSide: 11,
  wide: { enabled: true, penaltyRuns: 1, countsAsBall: false },
  noBall: { enabled: true, penaltyRuns: 1, countsAsBall: false },
  freeHitAfterNoBall: true,
  lastManStands: false,
  maxOversPerBowler: null,
  dlsAverageScore: 200,
};

/** 5 overs in a 20-over match and 20 in a 50-over match, scaled for others. */
export const defaultMinOversForDlsResult = (oversPerInnings: number): number =>
  oversPerInnings <= 20
    ? Math.ceil(oversPerInnings / 4)
    : Math.ceil((oversPerInnings * 2) / 5);

export type Match = {
  id: string;
  createdAt: string;
  teams: Record<TeamId, { name: string }>;
  toss: { wonBy: TeamId; decision: "bat" | "bowl" };
  rules: MatchRules;
};
