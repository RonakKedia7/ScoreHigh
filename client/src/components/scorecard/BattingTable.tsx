import {
  batterLabel,
  BATTING_COLUMNS,
  rateText,
  StatHeader,
  StatValues,
} from "@/components/scoring/StatRow";
import Text from "@/components/ui/Text";
import type { InningsScorecard } from "@/domain";
import { extrasText, oversText } from "@/utils/scorecardText";
import { View } from "react-native";

type BattingTableProps = {
  card: InningsScorecard;
  /** "Did not bat" or "Yet to bat". */
  didNotBatLabel: string;
};

const BattingTable = ({ card, didNotBatLabel }: BattingTableProps) => {
  const { batting, extras, didNotBat, target } = card;
  const breakdown = extrasText(extras);
  const wickets = `${card.runs}/${card.wickets}`;
  return (
    <View className="mb-7">
      <StatHeader
        title="Batting"
        serifTitle
        columns={BATTING_COLUMNS}
        className="border-b border-ink pb-1.5"
      />
      {batting.map((batter) => {
        const isOut = batter.status === "out" || batter.status === "retiredOut";
        return (
          <View
            key={batter.player.id}
            accessible
            accessibilityLabel={`${batterLabel(batter, batter.statusText)}, fours ${batter.fours}, sixes ${batter.sixes}`}
            className="border-b border-rule py-2.5"
          >
            <View className="flex-row items-start">
              <View className="flex-1 pr-2">
                <Text className="text-base font-semibold text-ink">
                  {batter.player.name}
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
            <Text className={`text-xs ${isOut ? "text-muted" : "text-forest"}`}>
              {batter.statusText}
            </Text>
          </View>
        );
      })}
      <View className="flex-row items-baseline justify-between gap-3 border-b border-rule py-2.5">
        <Text className="shrink text-base text-ink">
          Extras{" "}
          {breakdown ? (
            <Text className="text-sm text-muted">({breakdown})</Text>
          ) : null}
        </Text>
        <Text className="text-base font-semibold text-ink">{extras.total}</Text>
      </View>
      <View className="-mx-5 flex-row items-center justify-between gap-3 border-b border-rule bg-cream px-5 py-3">
        <View className="shrink">
          <Text className="text-base font-bold text-ink">Total</Text>
          <Text className="text-sm text-muted">
            {oversText(card.overs)}, run rate {(card.runRate ?? 0).toFixed(2)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xl font-bold text-ink">{wickets}</Text>
          {target !== null ? (
            <Text className="text-sm text-muted">Target {target}</Text>
          ) : null}
        </View>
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
