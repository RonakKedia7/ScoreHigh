import { count } from "@/domain";
import Text from "@/components/ui/Text";
import { View } from "react-native";

/** Large text settings still apply, up to what fits the columns. */
export const MAX_FONT_SCALE = 1.3;

type StatHeaderProps = {
  title: string;
  columns: string[];
  /** The band behind it, if it has one. */
  className?: string;
};

/** Rates need more room than counts. */
const widthOf = (index: number, columns: number) =>
  index === columns - 1 ? "w-[52px]" : index === 0 ? "w-9" : "w-7";

export const StatHeader = ({
  title,
  columns,
  className = "",
}: StatHeaderProps) => (
  <View className={`flex-row items-center justify-between ${className}`}>
    <Text className="text-xs font-semibold text-muted">{title}</Text>
    <View className="shrink-0 flex-row">
      {columns.map((column, index) => (
        <Text
          key={column}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          className={`text-right text-xs text-muted ${widthOf(index, columns.length)}`}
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
        className={`text-right text-sm ${widthOf(index, values.length)} ${index === 0 ? "font-semibold text-ink" : "text-muted"}`}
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
