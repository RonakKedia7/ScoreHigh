import BallByBall from "@/components/scorecard/BallByBall";
import BattingTable from "@/components/scorecard/BattingTable";
import BowlingTable from "@/components/scorecard/BowlingTable";
import FallOfWickets from "@/components/scorecard/FallOfWickets";
import InningsTabs from "@/components/scorecard/InningsTabs";
import ScorecardHeader from "@/components/scorecard/ScorecardHeader";
import EmptyState from "@/components/ui/EmptyState";
import { inningsScorecard } from "@/domain";
import { useMatchStore } from "@/stores/useMatchStore";
import {
  didNotBatLabel,
  wicketLines,
  wicketsTitle,
} from "@/utils/scorecardText";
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
      <ScorecardHeader state={state}>
        <InningsTabs state={state} selected={selected} onSelect={setPicked} />
      </ScorecardHeader>
      <ScrollView
        // A new innings starts at its top.
        key={selected}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
      >
        {innings && card ? (
          <>
            <BattingTable
              card={card}
              didNotBatLabel={didNotBatLabel(state, innings)}
            />
            <BowlingTable state={state} innings={innings} card={card} />
            <FallOfWickets
              title={wicketsTitle(card)}
              lines={wicketLines(innings, card)}
            />
            <BallByBall innings={innings} />
          </>
        ) : (
          <EmptyState
            title="No innings yet"
            message="The scorecard fills in once play starts."
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
