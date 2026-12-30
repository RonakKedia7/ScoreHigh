import { formatOvers, runRate, strikeRate, type Innings } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";
import {
  batterLabel,
  BATTING_COLUMNS,
  bowlerLabel,
  BOWLING_COLUMNS,
  rateText,
  StatHeader,
  StatValues,
} from "./StatRow";

/** The batters at the crease and the current bowler. */
const PlayerStats = ({ innings }: { innings: Innings }) => {
  const { strikerId, nonStrikerId, batters, bowlers, overs } = innings;
  const atCrease = [strikerId, nonStrikerId].flatMap(
    (id) => batters.find(({ player }) => player.id === id) ?? [],
  );
  const bowlerId = overs.at(-1)!.bowlerIds.at(-1);
  const bowler = bowlers.find(({ player }) => player.id === bowlerId)!;

  return (
    <View className="mx-4 mt-4 overflow-hidden rounded-card border border-rule bg-paper">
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
            className="min-h-[52px] flex-row items-center border-b border-rule px-5"
          >
            <Text className="mr-2 w-4 shrink-0 text-base font-semibold text-muted">
              {onStrike ? "*" : ""}
            </Text>
            <Text
              numberOfLines={1}
              className={`min-w-0 flex-1 pr-2 text-sm font-bold ${
                onStrike ? "text-ink" : "text-muted"
              }`}
            >
              {player.name}
            </Text>
            <StatValues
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

      <StatHeader title="Bowler" columns={BOWLING_COLUMNS} />
      <View
        accessible
        accessibilityLabel={bowlerLabel(bowler, formatOvers(bowler.balls))}
        className="min-h-[52px] flex-row items-center px-5"
      >
        <Text
          numberOfLines={1}
          className="min-w-0 flex-1 pr-2 text-sm font-bold text-ink"
        >
          {bowler.player.name}
        </Text>
        <StatValues
          values={[
            formatOvers(bowler.balls),
            bowler.maidens,
            bowler.runs,
            bowler.wickets,
            rateText(runRate(bowler.runs, bowler.balls)),
          ]}
        />
      </View>
    </View>
  );
};

export default PlayerStats;
