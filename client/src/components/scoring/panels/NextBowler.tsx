import BowlerPicker from "@/components/scoring/BowlerPicker";
import type { Innings, MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { Text, View } from "react-native";

type NextBowlerProps = { state: MatchState; innings: Innings; scorer: Scorer };

const NextBowler = ({ state, innings, scorer }: NextBowlerProps) => (
  <View className="px-4 pt-4">
    <Text className="mb-3 text-2xl font-extrabold text-text-primary">
      Next Bowler
    </Text>
    <BowlerPicker
      state={state}
      innings={innings}
      overIndex={innings.overs.length}
      addLabel="Add & Start Over"
      onPick={(bowler) => scorer.record({ type: "overStarted", bowler })}
    />
  </View>
);

export default NextBowler;
