import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { matchResult, resultText, type MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

export const TieDecision = ({ scorer }: { scorer: Scorer }) => (
  <View className="px-4 pt-4">
    <Card title="Scores Level">
      <Text className="text-base text-text-secondary">
        Play a Super Over, or leave the match as a tie?
      </Text>
    </Card>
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
    <View className="px-4 pt-4">
      <Card>
        <Text className="text-center text-[11px] font-bold tracking-[2px] text-text-tertiary">
          RESULT
        </Text>
        <Text className="mt-2 text-center text-2xl font-black text-primary">
          {resultText(state)}
        </Text>
        {note ? (
          <Text className="mt-2 text-center text-sm text-text-secondary">
            {note}
          </Text>
        ) : null}
      </Card>
      <View className="gap-3">
        <Button
          label="View Scorecard"
          onPress={() => router.push("/scorecard")}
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
