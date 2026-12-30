import { count } from "@/domain";
import Text from "@/components/ui/Text";
import { LINE_SCALE, TIGHT_SCALE } from "@/constants/textScale";
import { View } from "react-native";

type StatHeaderProps = {
  title: string;
  columns: string[];
  /** A heading in the style of a page section. */
  headingTitle?: boolean;
  /** The column that stands out: runs for batters, wickets for bowlers. */
  strongColumn?: number;
};

/** Rates need more room than counts. */
const widthOf = (index: number, columns: number) =>
  index === columns - 1 ? "w-[52px]" : index === 0 ? "w-9" : "w-7";

// Columns are ruled from top to bottom, as in a scorebook.
const COLUMN = "border-l border-rule text-center";

export const StatHeader = ({
  title,
  columns,
  headingTitle = false,
  strongColumn = 0,
}: StatHeaderProps) => (
  <View className="flex-row items-stretch justify-between border-b border-ink">
    {headingTitle ? (
      <Text
        heading
        accessibilityRole="header"
        maxFontSizeMultiplier={LINE_SCALE}
        className="shrink pb-1.5 text-lg text-ink"
      >
        {title}
      </Text>
    ) : (
      <Text
        maxFontSizeMultiplier={LINE_SCALE}
        className="text-xs font-semibold text-muted"
      >
        {title}
      </Text>
    )}
    <View className="shrink-0 flex-row items-stretch">
      {columns.map((column, index) => (
        <Text
          key={column}
          maxFontSizeMultiplier={TIGHT_SCALE}
          className={`text-xs ${headingTitle ? "pt-1.5" : ""} ${COLUMN} ${index === strongColumn ? "font-semibold text-ink" : "text-muted"} ${widthOf(index, columns.length)}`}
        >
          {column}
        </Text>
      ))}
    </View>
  </View>
);

/** The figures at the right of a batter's or bowler's row. */
export const StatValues = ({
  values,
  strongColumn = 0,
  dense = false,
}: {
  values: (string | number)[];
  strongColumn?: number;
  /** For the live screen, where every line counts. */
  dense?: boolean;
}) => (
  <View className="shrink-0 flex-row items-stretch self-stretch">
    {values.map((value, index) => (
      <Text
        key={index}
        numberOfLines={1}
        maxFontSizeMultiplier={TIGHT_SCALE}
        className={`text-sm ${dense ? "py-1.5" : "py-2.5 leading-[22px]"} ${COLUMN} ${widthOf(index, values.length)} ${index === strongColumn ? "font-semibold text-ink" : "text-muted"}`}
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
export const BOWLING_COLUMNS = ["O", "M", "R", "W", "Econ"];
/** A strike rate, with a dash before there is one. */
export const rateText = (rate: number | null) => rate?.toFixed(1) ?? "-";
/** Economy is shown to two places, as on printed scorecards. */
export const economyText = (rate: number | null) => rate?.toFixed(2) ?? "-";
