import { Glow } from "@/components/ui/Moments";
import Text from "@/components/ui/Text";
import { TIGHT_SCALE } from "@/constants/textScale";
import { useColors } from "@/hooks/useTheme";
import {
  count,
  formatOvers,
  runRate,
  strikeRate,
  type Innings,
} from "@scorehigh/engine";
import {
  batterLabel,
  BATTING_COLUMNS,
  bowlerLabel,
  economyText,
  latestMilestone,
  rateText,
} from "@scorehigh/engine/display";
import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { StatHeader, StatValues } from "./StatRow";

/** The batters at the crease, their partnership and the current bowler. */
const PlayerStats = ({ innings }: { innings: Innings }) => {
  const colors = useColors();
  const { strikerId, nonStrikerId, batters, bowlers, overs, partnership } =
    innings;
  const atCrease = [strikerId, nonStrikerId].flatMap(
    (id) => batters.find(({ player }) => player.id === id) ?? [],
  );
  const bowlerId = overs.at(-1)!.bowlerIds.at(-1);
  const bowler = bowlers.find(({ player }) => player.id === bowlerId)!;
  const figures = `${formatOvers(bowler.balls)}–${bowler.maidens}–${bowler.runs}–${bowler.wickets}`;

  const milestone = latestMilestone(innings);

  return (
    <View className="px-5 pt-2">
      <StatHeader title="Batters" columns={BATTING_COLUMNS} />
      {atCrease.map((batter) => {
        const { player, runs, balls, fours, sixes } = batter;
        const onStrike = player.id === strikerId;
        return (
          <View
            key={player.id}
            accessible
            accessibilityLabel={batterLabel(
              batter,
              onStrike ? "on strike" : "not on strike",
            )}
            className="flex-row items-center border-b border-rule"
          >
            {milestone?.batterId === player.id ? (
              <Glow key={milestone.title} />
            ) : null}
            <View className="w-5">
              {onStrike ? (
                <Ionicons name="caret-forward" size={14} color={colors.brass} />
              ) : null}
            </View>
            <Text
              numberOfLines={1}
              className={`flex-1 pr-1 text-base text-ink ${
                onStrike ? "font-semibold" : ""
              }`}
            >
              {player.name}
            </Text>
            <StatValues
              dense
              values={[
                runs,
                balls,
                fours,
                sixes,
                rateText(strikeRate(runs, balls)),
              ]}
            />
          </View>
        );
      })}
      <Text className="py-1.5 pl-5 text-sm text-muted">
        Partnership{" "}
        <Text className="font-semibold text-ink">{partnership.runs}</Text> (
        {count(partnership.balls, "ball")})
      </Text>

      <View
        accessible
        accessibilityLabel={bowlerLabel(bowler, formatOvers(bowler.balls))}
        className="min-h-[40px] flex-row items-center border-t border-rule"
      >
        <Text
          numberOfLines={1}
          className="flex-1 pr-2 text-base font-semibold text-ink"
        >
          {bowler.player.name}
        </Text>
        <Text
          maxFontSizeMultiplier={TIGHT_SCALE}
          className="text-base text-ink"
        >
          {figures}
        </Text>
        <Text
          maxFontSizeMultiplier={TIGHT_SCALE}
          className="ml-3 text-sm text-muted"
        >
          Econ {economyText(runRate(bowler.runs, bowler.balls))}
        </Text>
      </View>
    </View>
  );
};

export default PlayerStats;
