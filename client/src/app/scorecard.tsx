import InningsCharts from "@/components/charts/InningsCharts";
import BallByBall from "@/components/scorecard/BallByBall";
import BattingTable from "@/components/scorecard/BattingTable";
import BookPage from "@/components/ui/BookPage";
import BowlingTable from "@/components/scorecard/BowlingTable";
import FallOfWickets from "@/components/scorecard/FallOfWickets";
import InningsTabs from "@/components/scorecard/InningsTabs";
import ScorecardHeader from "@/components/scorecard/ScorecardHeader";
import Choices from "@/components/ui/Choices";
import EmptyState from "@/components/ui/EmptyState";
import { inningsScorecard } from "@scorehigh/engine";
import { useMatchStore } from "@/stores/useMatchStore";
import {
  didNotBatLabel,
  wicketLines,
  wicketsTitle,
} from "@scorehigh/engine/display";
import { Redirect } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import Page from "@/components/ui/Page";

export default function ScorecardScreen() {
  const state = useMatchStore((s) => s.current?.state);
  // Opens on the innings being played, until another is picked.
  const [picked, setPicked] = useState<number | null>(null);
  const [view, setView] = useState<"card" | "charts">("card");
  if (!state) return <Redirect href="/" />;

  const selected = picked ?? state.innings.length - 1;
  const innings = state.innings.at(selected);
  const card = innings && inningsScorecard(state, innings);

  return (
    <Page>
      <ScorecardHeader state={state}>
        <InningsTabs state={state} selected={selected} onSelect={setPicked} />
      </ScorecardHeader>
      <ScrollView
        // A new innings starts at its top, and so do its charts.
        key={`${selected} ${view}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <BookPage>
          {innings && card ? (
            <>
              <View className="mb-5">
                <Choices
                  columns={2}
                  options={[
                    { value: "card", label: "Scorecard" },
                    { value: "charts", label: "Charts" },
                  ]}
                  value={view}
                  onChange={setView}
                />
              </View>
              {view === "charts" ? (
                <InningsCharts state={state} innings={innings} />
              ) : (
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
              )}
            </>
          ) : (
            <EmptyState
              title="No innings yet"
              message="The scorecard fills in once play starts."
            />
          )}
        </BookPage>
      </ScrollView>
    </Page>
  );
}
