import ControlPad from "@/components/scoring/ControlPad";
import Header from "@/components/scoring/Header";
import OverStrip from "@/components/scoring/OverStrip";
import { MatchResult, TieDecision } from "@/components/scoring/panels/MatchEnd";
import NextBatter from "@/components/scoring/panels/NextBatter";
import NextBowler from "@/components/scoring/panels/NextBowler";
import StartInnings from "@/components/scoring/panels/StartInnings";
import PlayerStats from "@/components/scoring/PlayerStats";
import ScoreBoard from "@/components/scoring/ScoreBoard";
import BookPage from "@/components/ui/BookPage";
import Button from "@/components/ui/Button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { Laurels } from "@/components/ui/Moments";
import Text from "@/components/ui/Text";
import {
  currentInnings,
  matchResult,
  nextStep,
  resultText,
  type MatchState,
  type NextStep,
} from "@/domain";
import { useScorer, type Scorer } from "@/hooks/useScorer";
import { useMatchStore } from "@/stores/useMatchStore";
import { inningsTitle } from "@/utils/inningsText";
import { usePreferences } from "@/stores/usePreferences";
import { useKeepAwake } from "expo-keep-awake";
import { Redirect } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Page from "@/components/ui/Page";

/** Keeps the screen on for as long as it is drawn. */
const KeepAwake = () => {
  // It is only a comfort, so a failure to turn it off again is no error.
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  return null;
};

type StepProps = { state: MatchState; scorer: Scorer };

/** Between balls: everything in view, with the keys fixed at the bottom. */
const LiveScoring = ({ state, scorer }: StepProps) => {
  const innings = currentInnings(state)!;
  return (
    <View className="flex-1">
      {/* Scrolls only on phones too small to show it all above the keys. */}
      <ScrollView
        style={{ flexGrow: 0, flexShrink: 1 }}
        alwaysBounceVertical={false}
        showsVerticalScrollIndicator={false}
      >
        <PlayerStats innings={innings} />
      </ScrollView>
      <OverStrip innings={innings} />
      {scorer.error ? (
        <View className="px-4 pt-3">
          <ErrorBanner message={scorer.error} />
        </View>
      ) : null}
      <ControlPad state={state} scorer={scorer} />
    </View>
  );
};

type StepPanelProps = StepProps & {
  step: Exclude<NextStep, { type: "ball" }>;
};

/** Whatever the match needs before the next ball. The engine decides what. */
const StepPanel = ({ state, scorer, step }: StepPanelProps) => {
  const innings = currentInnings(state)!;
  switch (step.type) {
    case "startInnings":
      return <StartInnings state={state} step={step} scorer={scorer} />;
    case "newBatter":
      return <NextBatter state={state} innings={innings} scorer={scorer} />;
    case "newOver":
      return <NextBowler state={state} innings={innings} scorer={scorer} />;
    case "decideTie":
      return <TieDecision state={state} scorer={scorer} />;
    case "finished":
      return <MatchResult state={state} />;
  }
};

const titleFor = (state: MatchState, step: NextStep): string => {
  switch (step.type) {
    case "startInnings":
      if (step.round > 0) return "Super Over";
      return state.innings.length > 0 ? "Innings Break" : "Openers";
    case "decideTie":
      return "Scores Level";
    case "finished":
      return "Result";
    default:
      return inningsTitle(state, currentInnings(state)!);
  }
};

export default function ScoringScreen() {
  const current = useMatchStore((s) => s.current);
  const scorer = useScorer();
  const keepAwake = usePreferences((s) => s.keepAwake);
  if (!current) return <Redirect href="/" />;

  const { state, events } = current;
  const innings = currentInnings(state);
  const step = nextStep(state);
  const midInnings = step.type === "newBatter" || step.type === "newOver";

  return (
    <Page>
      {keepAwake && step.type !== "finished" ? <KeepAwake /> : null}
      <Header title={titleFor(state, step)}>
        {step.type === "finished" ? (
          <View className="pt-1">
            {matchResult(state)?.type === "won" ? <Laurels /> : null}
            <Text
              heading
              className="px-6 pb-6 pt-1 text-center text-2xl text-ivory"
            >
              {resultText(state)}
            </Text>
          </View>
        ) : innings && (midInnings || step.type === "ball") ? (
          <ScoreBoard state={state} innings={innings} compact={midInnings} />
        ) : null}
      </Header>
      {step.type === "ball" ? (
        <LiveScoring state={state} scorer={scorer} />
      ) : (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {midInnings && innings ? <OverStrip innings={innings} /> : null}
            <BookPage>
              <ErrorBanner message={scorer.error} />
              {/* A new key clears half-filled inputs once the match moves on. */}
              <StepPanel
                key={events.length}
                state={state}
                scorer={scorer}
                step={step}
              />
              {events.length > 0 ? (
                <Button
                  label="Undo Last Action"
                  variant="quiet"
                  className="mt-2"
                  onPress={scorer.undo}
                />
              ) : null}
            </BookPage>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </Page>
  );
}
