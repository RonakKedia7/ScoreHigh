import { resultText, tossText, type MatchState } from "@/domain";
import { Text, View } from "react-native";
import CardFrame from "./CardFrame";

const MatchSummary = ({ state }: { state: MatchState }) => {
  const { teamA, teamB } = state.match.teams;
  const result = resultText(state);
  return (
    <CardFrame>
      <View className="p-5">
        <Text className="text-3xl font-black text-text-primary">
          {teamA.name}{" "}
          <Text className="text-2xl font-bold text-text-secondary">vs</Text>{" "}
          {teamB.name}
        </Text>
        <View className="mt-4 border-t border-border-light pt-3">
          {result ? (
            <Text className="mb-1 text-base font-bold text-primary-500">
              {result}
            </Text>
          ) : null}
          <Text className="text-sm text-text-secondary">
            {tossText(state.match)}
          </Text>
        </View>
      </View>
    </CardFrame>
  );
};

export default MatchSummary;
