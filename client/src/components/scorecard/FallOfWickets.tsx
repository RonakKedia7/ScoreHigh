import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { LINE_SCALE } from "@/constants/textScale";
import { count } from "@/domain";
import type { WicketLine } from "@/utils/scorecardText";
import { View } from "react-native";

/** Each wicket, with a bar for the partnership it ended. */
const FallOfWickets = ({
  title,
  lines,
}: {
  title: string;
  lines: WicketLine[];
}) => {
  if (lines.length === 0) return null;
  const longest = Math.max(1, ...lines.map((line) => line.partnership.runs));
  return (
    <Section title={title}>
      {lines.map(({ score, batter, overs, partnership }, index) => (
        <View
          key={index}
          accessible
          accessibilityLabel={`${batter ? `${score}, ${batter}` : "Unbroken partnership"}, ${overs} overs, partnership of ${count(partnership.runs, "run")} from ${count(partnership.balls, "ball")}`}
          className="flex-row items-stretch border-b border-rule"
        >
          <Text
            maxFontSizeMultiplier={LINE_SCALE}
            className="min-w-[60px] border-r border-rule py-2.5 text-base font-semibold text-ink"
          >
            {batter ? score : "–"}
          </Text>
          <View className="flex-1 py-2.5 pl-3">
            <View className="flex-row items-baseline gap-3">
              <Text className="flex-1 text-base text-ink">
                {batter ?? "Unbroken"}
              </Text>
              <Text className="text-sm text-muted">{overs} ov</Text>
            </View>
            <View className="mt-1.5 flex-row items-center gap-3">
              <View className="h-2 flex-1 bg-cream">
                <View
                  className={`h-full ${batter ? "bg-leaf" : "bg-brass"}`}
                  style={{ width: `${(partnership.runs / longest) * 100}%` }}
                />
              </View>
              <Text className="min-w-[64px] text-right text-sm text-muted">
                <Text className="font-semibold text-ink">
                  {partnership.runs}
                </Text>{" "}
                ({partnership.balls})
              </Text>
            </View>
          </View>
        </View>
      ))}
    </Section>
  );
};

export default FallOfWickets;
