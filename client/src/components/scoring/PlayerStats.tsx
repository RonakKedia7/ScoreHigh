import { formatOvers, runRate, strikeRate, type Innings } from "@/domain";
import { Text, View } from "react-native";
import {
  BATTING_COLUMNS,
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
    <View className="mx-4 mt-4 overflow-hidden rounded-card border border-border-light bg-surface shadow-card-md">
      <StatHeader title="Batters" columns={BATTING_COLUMNS} />
      {atCrease.map(({ player, runs, balls, fours, sixes }) => {
        const onStrike = player.id === strikerId;
        return (
          <View
            key={player.id}
            className="h-[52px] flex-row items-center border-b border-border-light px-5"
          >
            <Text className="mr-2 w-4 shrink-0 text-base font-black text-text-secondary">
              {onStrike ? "*" : ""}
            </Text>
            <Text
              numberOfLines={1}
              className={`min-w-0 flex-1 pr-2 text-sm font-bold ${
                onStrike ? "text-text-primary" : "text-text-secondary"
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
      <View className="h-[52px] flex-row items-center px-5">
        <Text
          numberOfLines={1}
          className="min-w-0 flex-1 pr-2 text-sm font-bold text-text-primary"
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
