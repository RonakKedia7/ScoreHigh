import {
  count,
  DEFAULT_RULES,
  whyRulesInvalid,
  type Match,
  type MatchRules,
  type TeamId,
} from "@scorehigh/engine";
import { recall, remember } from "@/storage/preferences";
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

type RulesForm = Pick<
  MatchSetupForm,
  "players" | "wide" | "noBall" | "freeHit" | "lastManStands" | "oversPerBowler"
>;

export const STANDARD_RULES: RulesForm = {
  players: String(DEFAULT_RULES.playersPerSide),
  wide: extraForm(DEFAULT_RULES.wide),
  noBall: extraForm(DEFAULT_RULES.noBall),
  freeHit: DEFAULT_RULES.freeHitAfterNoBall,
  lastManStands: DEFAULT_RULES.lastManStands,
  oversPerBowler: "",
};

const NEW_MATCH = {
  teamA: "",
  teamB: "",
  tossWonBy: "teamA" as TeamId,
  decision: "bat" as const,
  overs: "",
} satisfies Partial<MatchSetupForm>;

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

const rulesOf = (form: RulesForm): RulesForm => ({
  players: form.players,
  wide: form.wide,
  noBall: form.noBall,
  freeHit: form.freeHit,
  lastManStands: form.lastManStands,
  oversPerBowler: form.oversPerBowler,
});

export const usesStandardRules = (form: RulesForm) =>
  JSON.stringify(rulesOf(form)) === JSON.stringify(STANDARD_RULES);

const areUsable = (rules: RulesForm) =>
  // The overs belong to the match. One over suits any limit for a bowler.
  whyRulesInvalid(toRules({ ...NEW_MATCH, ...rules, overs: "1" })) === null;

const RULES = "matchRules";

/** The rules used last time, or the standard ones if they can't be read. */
export const recallRules = (): RulesForm => {
  try {
    const saved = JSON.parse(recall(RULES) ?? "null");
    if (!saved) return STANDARD_RULES;
    const rules = rulesOf(saved);
    const switches = [
      rules.freeHit,
      rules.lastManStands,
      rules.wide.enabled,
      rules.wide.countsAsBall,
      rules.noBall.enabled,
      rules.noBall.countsAsBall,
    ];
    return switches.every((value) => typeof value === "boolean") &&
      areUsable(rules)
      ? rules
      : STANDARD_RULES;
  } catch {
    return STANDARD_RULES;
  }
};

type MatchSetupStore = {
  form: MatchSetupForm;
  update: (changes: Partial<MatchSetupForm>) => void;
  /** Clears the match but keeps the rules, which usually stay the same. */
  resetMatch: () => void;
};

export const useMatchSetup = create<MatchSetupStore>((set) => ({
  form: { ...NEW_MATCH, ...recallRules() },
  update: (changes) =>
    set((state) => {
      const form = { ...state.form, ...changes };
      const rules = rulesOf(form);
      const changed =
        JSON.stringify(rules) !== JSON.stringify(rulesOf(state.form));
      if (changed && areUsable(rules)) remember(RULES, JSON.stringify(rules));
      return { form };
    }),
  resetMatch: () => set(({ form }) => ({ form: { ...form, ...NEW_MATCH } })),
}));
