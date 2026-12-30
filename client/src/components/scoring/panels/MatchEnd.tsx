import InningsSummary from "@/components/scoring/InningsSummary";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { matchResult, type MatchState } from "@scorehigh/engine";
import type { Scorer } from "@/hooks/useScorer";
import { useRouter } from "expo-router";
import { View } from "react-native";

const AllInnings = ({ state }: { state: MatchState }) =>
  state.innings.map((innings, index) => (
    <InningsSummary key={index} state={state} innings={innings} />
  ));

type TieDecisionProps = { state: MatchState; scorer: Scorer };

export const TieDecision = ({ state, scorer }: TieDecisionProps) => (
  <View>
    <Section>
      <AllInnings state={state} />
      <Text className="mt-4 text-base text-ink">
        Play a Super Over, or leave the match as a tie?
      </Text>
    </Section>
    <View className="gap-3">
      <Button
        label="Super Over"
        onPress={() =>
          scorer.record({ type: "tieDecided", decision: "superOver" })
        }
      />
      <Button
        label="Accept Tie"
        variant="plain"
        onPress={() =>
          scorer.record({ type: "tieDecided", decision: "acceptTie" })
        }
      />
    </View>
  </View>
);

export const MatchResult = ({ state }: { state: MatchState }) => {
  const router = useRouter();
  const result = matchResult(state);
  const note = result?.type === "noResult" ? result.note : "";
  return (
    <View>
      {note ? (
        <Text className="mb-3 text-center text-base text-muted">{note}</Text>
      ) : null}
      <View className="mb-7">
        <AllInnings state={state} />
      </View>
      <View className="gap-3">
        <Button
          label="View Scorecard"
          onPress={() => router.navigate("/scorecard")}
        />
        <Button
          label="Back to Matches"
          variant="plain"
          onPress={() => router.dismissTo("/")}
        />
      </View>
    </View>
  );
};
