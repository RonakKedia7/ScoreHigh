import ControlPad from "@/components/scoring/ControlPad";
import Header from "@/components/scoring/Header";
import { MatchResult, TieDecision } from "@/components/scoring/panels/MatchEnd";
import NextBatter from "@/components/scoring/panels/NextBatter";
import NextBowler from "@/components/scoring/panels/NextBowler";
import StartInnings from "@/components/scoring/panels/StartInnings";
import PlayerStats from "@/components/scoring/PlayerStats";
import ScoreCard from "@/components/scoring/ScoreCard";
import Button from "@/components/ui/Button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { currentInnings, nextStep, type MatchState } from "@/domain";
import { useScorer, type Scorer } from "@/hooks/useScorer";
import { useMatchStore } from "@/stores/useMatchStore";
import { Redirect } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type StepPanelProps = { state: MatchState; scorer: Scorer };

/** Whatever the match needs next. Only the engine decides what that is. */
const StepPanel = ({ state, scorer }: StepPanelProps) => {
  const step = nextStep(state);
  const innings = currentInnings(state)!;
  switch (step.type) {
    case "startInnings":
      return <StartInnings state={state} step={step} scorer={scorer} />;
    case "newBatter":
      return <NextBatter state={state} innings={innings} scorer={scorer} />;
    case "newOver":
      return <NextBowler state={state} innings={innings} scorer={scorer} />;
    case "decideTie":
      return <TieDecision scorer={scorer} />;
    case "finished":
      return <MatchResult state={state} />;
    case "ball":
      return (
        <>
          <PlayerStats innings={innings} />
          <ControlPad state={state} scorer={scorer} />
        </>
      );
  }
};

export default function ScoringScreen() {
  const current = useMatchStore((s) => s.current);
  const scorer = useScorer();
  if (!current) return <Redirect href="/" />;

  const { state, events } = current;
  const innings = currentInnings(state);
  const scoring = nextStep(state).type === "ball";

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      className="flex-1 bg-ivory"
    >
      <Header />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {innings ? <ScoreCard state={state} innings={innings} /> : null}
          {scorer.error ? (
            <View className="px-4 pt-4">
              <ErrorBanner message={scorer.error} />
            </View>
          ) : null}
          {/* A new key clears half-filled inputs once the match moves on. */}
          <StepPanel
            key={scoring ? "ball" : events.length}
            state={state}
            scorer={scorer}
          />
          {!scoring && events.length > 0 ? (
            <Button
              label="Undo Last Action"
              variant="plain"
              className="mx-4 mt-3"
              onPress={scorer.undo}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
