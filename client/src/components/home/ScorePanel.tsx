import { LIGHT } from "@/constants/colors";
import { LINE_SCALE } from "@/constants/textScale";
import NumberPlates from "@/components/ui/NumberPlates";
import Text from "@/components/ui/Text";
import type { InningsLine } from "@/utils/matchListText";
import { View } from "react-native";

type LineProps = { line: InningsLine; large: boolean };

const Line = ({ line: { team, score, note }, large }: LineProps) => {
  const figures = (
    <View className="flex-row items-center gap-2">
      {score ? (
        <NumberPlates
          size={large ? "medium" : "small"}
          value={score}
          label={score.replace("/", " for ")}
          slashColor={LIGHT.ivory}
        />
      ) : null}
      <Text
        maxFontSizeMultiplier={LINE_SCALE}
        className={`text-sm text-brassLight ${large ? "" : "min-w-[46px] text-right"}`}
      >
        {note}
      </Text>
    </View>
  );
  if (large) {
    return (
      <View className="gap-1.5">
        <Text
          heading
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="text-xl text-ivory"
        >
          {team}
        </Text>
        <View className="flex-row">{figures}</View>
      </View>
    );
  }
  return (
    <View className="min-h-[30px] flex-row items-center gap-3">
      <Text
        numberOfLines={2}
        maxFontSizeMultiplier={LINE_SCALE}
        className="flex-1 text-base font-semibold text-ivory"
      >
        {team}
      </Text>
      {figures}
    </View>
  );
};

type ScorePanelProps = {
  lines: InningsLine[];
  /** The side at bat, if it should stand out. */
  batting?: number;
  /** What the match needs next. */
  situation?: string | null;
};

/** A match as a small scoreboard. It is green in both themes. */
const ScorePanel = ({ lines, batting, situation }: ScorePanelProps) => (
  <View className="gap-2 rounded-control border border-brass bg-pavilion px-3 py-2.5">
    {lines.map((line, index) => (
      <Line key={index} line={line} large={index === batting} />
    ))}
    {situation ? (
      <Text className="mt-0.5 border-t border-brass pt-2 text-base font-semibold text-ivory">
        {situation}
      </Text>
    ) : null}
  </View>
);

export default ScorePanel;
