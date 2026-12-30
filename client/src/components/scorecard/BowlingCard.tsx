import {
  bowlerLabel,
  BOWLING_COLUMNS,
  rateText,
  StatHeader,
  StatValues,
} from "@/components/scoring/StatRow";
import type { InningsScorecard } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import CardFrame from "./CardFrame";

const BowlingCard = ({ card }: { card: InningsScorecard }) => (
  <CardFrame>
    <StatHeader
      title="Bowling"
      columns={BOWLING_COLUMNS}
      className="border-b border-rule bg-cream px-5 py-3"
    />
    {card.bowling.map((bowler) => (
      <View
        key={bowler.player.id}
        accessible
        accessibilityLabel={bowlerLabel(bowler, bowler.overs)}
        className="flex-row items-center border-b border-rule px-5 py-4"
      >
        <Text
          numberOfLines={1}
          className="flex-1 pr-3 text-base font-bold text-ink"
        >
          {bowler.player.name}
        </Text>
        <StatValues
          values={[
            bowler.overs,
            bowler.maidens,
            bowler.runs,
            bowler.wickets,
            rateText(bowler.economy),
          ]}
        />
      </View>
    ))}
  </CardFrame>
);

export default BowlingCard;
