import BowlerPicker from "@/components/scoring/BowlerPicker";
import type { Innings, MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type NextBowlerProps = { state: MatchState; innings: Innings; scorer: Scorer };

const NextBowler = ({ state, innings, scorer }: NextBowlerProps) => (
  <View className="px-4 pt-4">
    <Text serif className="mb-3 text-xl text-ink">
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
