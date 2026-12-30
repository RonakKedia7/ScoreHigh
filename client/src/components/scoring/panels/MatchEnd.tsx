import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import { matchResult, resultText, type MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { useRouter } from "expo-router";
import Text from "@/components/ui/Text";
import { View } from "react-native";

export const TieDecision = ({ scorer }: { scorer: Scorer }) => (
  <View className="px-4 pt-4">
    <Section title="Scores Level">
      <Text className="text-base text-muted">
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
    <View className="px-4 pt-4">
      <Section>
        <Text className="text-center text-xs font-bold text-muted">Result</Text>
        <Text serif className="mt-2 text-center text-xl text-forest">
          {resultText(state)}
        </Text>
        {note ? (
          <Text className="mt-2 text-center text-sm text-muted">{note}</Text>
        ) : null}
      </Section>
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
