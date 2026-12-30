import {
  batterLabel,
  BATTING_COLUMNS,
  rateText,
  StatHeader,
  StatValues,
} from "@/components/scoring/StatRow";
import NumberPlates from "@/components/ui/NumberPlates";
import Text from "@/components/ui/Text";
import type { InningsScorecard } from "@scorehigh/engine";
import { useColors } from "@/hooks/useTheme";
import { extrasText, oversText } from "@scorehigh/engine/display";
import { View } from "react-native";

type BattingTableProps = {
  card: InningsScorecard;
  /** "Did not bat" or "Yet to bat". */
  didNotBatLabel: string;
};

const BattingTable = ({ card, didNotBatLabel }: BattingTableProps) => {
  const { batting, extras, didNotBat, target } = card;
  const breakdown = extrasText(extras);
  const colors = useColors();
  return (
    <View className="mb-7">
      <StatHeader title="Batting" headingTitle columns={BATTING_COLUMNS} />
      {batting.map((batter) => {
        const isOut = batter.status === "out" || batter.status === "retiredOut";
        return (
          <View
            key={batter.player.id}
            accessible
            accessibilityLabel={`${batterLabel(batter, batter.statusText)}, fours ${batter.fours}, sixes ${batter.sixes}`}
            className="flex-row items-stretch border-b border-rule"
          >
            <View className="flex-1 py-2.5 pr-2">
              <Text className="text-base font-semibold text-ink">
                {batter.player.name}
              </Text>
              <Text className={`text-xs ${isOut ? "text-muted" : "text-leaf"}`}>
                {/* Keeps "b" with the bowler when the line wraps. */}
                {batter.statusText.replace(" b ", " b\u00a0")}
              </Text>
            </View>
            <StatValues
              values={[
                batter.runs,
                batter.balls,
                batter.fours,
                batter.sixes,
                rateText(batter.strikeRate),
              ]}
            />
          </View>
        );
      })}
      <View className="flex-row items-baseline justify-between gap-3 py-2.5">
        <Text className="shrink text-base text-ink">
          Extras{" "}
          {breakdown ? (
            <Text className="text-sm text-muted">({breakdown})</Text>
          ) : null}
        </Text>
        <Text className="text-base font-semibold text-ink">{extras.total}</Text>
      </View>
      <View className="flex-row items-center justify-between gap-3 border-b-2 border-t border-ink py-3">
        <View className="shrink">
          <Text heading className="text-lg text-ink">
            Total
          </Text>
          <Text className="text-sm text-muted">
            {oversText(card.overs)}, run rate {(card.runRate ?? 0).toFixed(2)}
          </Text>
          {target !== null ? (
            <Text className="text-sm text-muted">Target {target}</Text>
          ) : null}
        </View>
        <NumberPlates
          size="medium"
          value={`${card.runs}/${card.wickets}`}
          label={`${card.runs} for ${card.wickets}`}
          maxWidth={170}
          slashColor={colors.ink}
        />
      </View>
      {didNotBat.length > 0 ? (
        <Text className="pt-2.5 text-sm text-ink">
          <Text className="text-muted">{didNotBatLabel}:</Text>{" "}
          {didNotBat.map(({ name }) => name).join(", ")}
        </Text>
      ) : null}
    </View>
  );
};

export default BattingTable;
