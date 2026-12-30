import {
  bowlerLabel,
  BOWLING_COLUMNS,
  economyText,
  StatHeader,
  StatValues,
} from "@/components/scoring/StatRow";
import Text from "@/components/ui/Text";
import type { Innings, InningsScorecard, MatchState } from "@/domain";
import { bowlerExtrasText, plainOvers } from "@/utils/scorecardText";
import { View } from "react-native";

type BowlingTableProps = {
  state: MatchState;
  innings: Innings;
  card: InningsScorecard;
};

const BowlingTable = ({ state, innings, card }: BowlingTableProps) => (
  <View className="mb-7">
    <StatHeader
      title="Bowling"
      headingTitle
      columns={BOWLING_COLUMNS}
      strongColumn={3}
      className="border-b border-ink pb-1.5"
    />
    {card.bowling.map((bowler) => {
      const extras = bowlerExtrasText(state, innings, bowler.player.id);
      return (
        <View
          key={bowler.player.id}
          accessible
          accessibilityLabel={[
            bowlerLabel(bowler, plainOvers(bowler.overs)),
            extras,
          ]
            .filter(Boolean)
            .join(", ")}
          className="flex-row items-start border-b border-rule py-2.5"
        >
          <View className="flex-1 pr-2">
            <Text className="text-base font-semibold text-ink">
              {bowler.player.name}
            </Text>
            {extras ? (
              <Text className="text-xs text-muted">{extras}</Text>
            ) : null}
          </View>
          <StatValues
            strongColumn={3}
            values={[
              plainOvers(bowler.overs),
              bowler.maidens,
              bowler.runs,
              bowler.wickets,
              economyText(bowler.economy),
            ]}
          />
        </View>
      );
    })}
  </View>
);

export default BowlingTable;
