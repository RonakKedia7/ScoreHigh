import { count } from "@/domain";
import { Text, View } from "react-native";

/** Large text settings still apply, up to what fits the columns. */
export const MAX_FONT_SCALE = 1.3;

type StatHeaderProps = { title: string; columns: string[] };

export const StatHeader = ({ title, columns }: StatHeaderProps) => (
  <View className="flex-row items-center justify-between border-b border-border-light bg-surfaceSecondary px-5 py-3">
    <Text className="text-[11px] font-black uppercase tracking-[1px] text-text-secondary">
      {title}
    </Text>
    <View className="shrink-0 flex-row">
      {columns.map((column, index) => (
        <Text
          key={column}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`text-center text-[11px] font-black text-text-tertiary ${
            index === columns.length - 1 ? "w-12" : "w-8"
          }`}
        >
          {column}
        </Text>
      ))}
    </View>
  </View>
);

/** The figures at the right of a batter's or bowler's row. */
export const StatValues = ({ values }: { values: (string | number)[] }) => (
  <View className="shrink-0 flex-row items-center">
    {values.map((value, index) => (
      <Text
        key={index}
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        className={`text-center text-sm ${
          index === values.length - 1 ? "w-12" : "w-8"
        } ${index === 0 ? "font-black text-text-primary" : "text-text-secondary"}`}
      >
        {value}
      </Text>
    ))}
  </View>
);

type BattingFigures = {
  player: { name: string };
  runs: number;
  balls: number;
};
type BowlingFigures = {
  player: { name: string };
  runs: number;
  wickets: number;
};

/** What a screen reader says for a row, instead of a list of bare numbers. */
export const batterLabel = (batter: BattingFigures, status: string) =>
  `${batter.player.name}, ${status}, ${count(batter.runs, "run")} from ${count(batter.balls, "ball")}`;
export const bowlerLabel = (bowler: BowlingFigures, overs: string) =>
  `${bowler.player.name}, ${count(bowler.wickets, "wicket")} for ${count(bowler.runs, "run")} in ${overs} overs`;

export const BATTING_COLUMNS = ["R", "B", "4s", "6s", "SR"];
export const BOWLING_COLUMNS = ["O", "M", "R", "W", "ER"];
/** Strike rates and economy, with a dash before there is one. */
export const rateText = (rate: number | null) => rate?.toFixed(1) ?? "-";
