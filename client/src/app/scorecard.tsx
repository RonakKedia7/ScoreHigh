import BallTimeline from "@/components/scorecard/BallTimeline";
import BattingCard from "@/components/scorecard/BattingCard";
import BowlingCard from "@/components/scorecard/BowlingCard";
import ExtrasCard from "@/components/scorecard/ExtrasCard";
import FallOfWickets from "@/components/scorecard/FallOfWickets";
import InningsHero from "@/components/scorecard/InningsHero";
import InningsTabs from "@/components/scorecard/InningsTabs";
import MatchSummary from "@/components/scorecard/MatchSummary";
import ScorecardHeader from "@/components/scorecard/ScorecardHeader";
import { inningsScorecard } from "@/domain";
import { useMatchStore } from "@/stores/useMatchStore";
import { Redirect } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ScorecardScreen() {
  const state = useMatchStore((s) => s.current?.state);
  // Opens on the innings being played, until another is picked.
  const [picked, setPicked] = useState<number | null>(null);
  if (!state) return <Redirect href="/" />;

  const selected = picked ?? state.innings.length - 1;
  const innings = state.innings.at(selected);
  const card = innings && inningsScorecard(state, innings);

  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      className="flex-1 bg-ivory"
    >
      <ScorecardHeader state={state} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <MatchSummary state={state} />
        <InningsTabs state={state} selected={selected} onSelect={setPicked} />
        {innings && card ? (
          <>
            <InningsHero card={card} />
            <BattingCard card={card} />
            <BowlingCard card={card} />
            <FallOfWickets card={card} />
            <ExtrasCard extras={card.extras} />
            <BallTimeline innings={innings} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
