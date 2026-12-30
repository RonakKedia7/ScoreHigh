import { resultText, tossText, type MatchState } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const MatchSummary = ({ state }: { state: MatchState }) => {
  const { teamA, teamB } = state.match.teams;
  const result = resultText(state);
  return (
    <CardFrame>
      <View className="p-5">
        <Text serif className="text-2xl text-ink">
          {teamA.name}{" "}
          <Text serif className="text-xl text-muted">
            vs
          </Text>{" "}
          {teamB.name}
        </Text>
        <View className="mt-4 border-t border-rule pt-3">
          {result ? (
            <Text className="mb-1 text-base font-bold text-forest">
              {result}
            </Text>
          ) : null}
          <Text className="text-sm text-muted">{tossText(state.match)}</Text>
        </View>
      </View>
    </CardFrame>
  );
};

export default MatchSummary;
