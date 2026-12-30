import {
  count,
  DEFAULT_RULES,
  whyRulesInvalid,
  type Match,
  type MatchRules,
  type TeamId,
} from "@/domain";
import { create } from "zustand";

type ExtraForm = { enabled: boolean; runs: string; countsAsBall: boolean };

/** The setup form. Numbers stay as text until the match starts. */
export type MatchSetupForm = {
  teamA: string;
  teamB: string;
  tossWonBy: TeamId;
  decision: "bat" | "bowl";
  overs: string;
  players: string;
  wide: ExtraForm;
  noBall: ExtraForm;
  freeHit: boolean;
  lastManStands: boolean;
  /** Empty means no limit. */
  oversPerBowler: string;
};

const extraForm = (rules: MatchRules["wide"]): ExtraForm => ({
  enabled: rules.enabled,
  runs: String(rules.penaltyRuns),
  countsAsBall: rules.countsAsBall,
});

const INITIAL_FORM: MatchSetupForm = {
  teamA: "",
  teamB: "",
  tossWonBy: "teamA",
  decision: "bat",
  overs: "",
  players: String(DEFAULT_RULES.playersPerSide),
  wide: extraForm(DEFAULT_RULES.wide),
  noBall: extraForm(DEFAULT_RULES.noBall),
  freeHit: DEFAULT_RULES.freeHitAfterNoBall,
  lastManStands: DEFAULT_RULES.lastManStands,
  oversPerBowler: "",
};

const wholeNumber = (text: string) =>
  /^\d+$/.test(text.trim()) ? Number(text) : NaN;

const toExtraRules = ({ enabled, runs, countsAsBall }: ExtraForm) => ({
  enabled,
  penaltyRuns: wholeNumber(runs),
  countsAsBall,
});

export const toRules = (form: MatchSetupForm): MatchRules => ({
  oversPerInnings: wholeNumber(form.overs),
  playersPerSide: wholeNumber(form.players),
  wide: toExtraRules(form.wide),
  noBall: toExtraRules(form.noBall),
  freeHitAfterNoBall: form.freeHit,
  lastManStands: form.lastManStands,
  maxOversPerBowler: form.oversPerBowler.trim()
    ? wholeNumber(form.oversPerBowler)
    : null,
});

export const whySetupInvalid = (form: MatchSetupForm): string | null => {
  const teamA = form.teamA.trim();
  const teamB = form.teamB.trim();
  if (!teamA || !teamB) return "Enter both team names.";
  if (teamA.toLowerCase() === teamB.toLowerCase()) {
    return "The teams need different names.";
  }
  return whyRulesInvalid(toRules(form));
};

export const toMatchSetup = (
  form: MatchSetupForm,
): Omit<Match, "id" | "createdAt"> => ({
  teams: {
    teamA: { name: form.teamA.trim() },
    teamB: { name: form.teamB.trim() },
  },
  toss: { wonBy: form.tossWonBy, decision: form.decision },
  rules: toRules(form),
});

const isStandard = (extra: ExtraForm, rules: MatchRules["wide"]) =>
  JSON.stringify(extra) === JSON.stringify(extraForm(rules));

/** The rules in one line, such as "11 a side, free hits". */
export const rulesText = (form: MatchSetupForm): string =>
  [
    `${form.players.trim() || "?"} a side`,
    form.noBall.enabled && form.freeHit ? "free hits" : "no free hits",
    form.oversPerBowler.trim() &&
      `${count(Number(form.oversPerBowler), "over")} a bowler`,
    form.lastManStands && "last man stands",
    !(
      isStandard(form.wide, DEFAULT_RULES.wide) &&
      isStandard(form.noBall, DEFAULT_RULES.noBall)
    ) && "own rules for extras",
  ]
    .filter(Boolean)
    .join(", ");

type MatchSetupStore = {
  form: MatchSetupForm;
  update: (changes: Partial<MatchSetupForm>) => void;
  /** Clears the match but keeps the rules, which usually stay the same. */
  resetMatch: () => void;
};

export const useMatchSetup = create<MatchSetupStore>((set) => ({
  form: INITIAL_FORM,
  update: (changes) => set(({ form }) => ({ form: { ...form, ...changes } })),
  resetMatch: () =>
    set(({ form }) => {
      const { teamA, teamB, tossWonBy, decision, overs } = INITIAL_FORM;
      return { form: { ...form, teamA, teamB, tossWonBy, decision, overs } };
    }),
}));
