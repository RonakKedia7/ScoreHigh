import { LINE_SCALE } from "@/constants/textScale";
import Text from "@/components/ui/Text";
import type { InningsLine } from "@/utils/matchListText";
import { View } from "react-native";

const InningsLines = ({ lines }: { lines: InningsLine[] }) => (
  <View className="gap-1">
    {lines.map(({ team, score, note }, index) => (
      <View key={index} className="flex-row items-baseline gap-3">
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={LINE_SCALE}
          className="flex-1 text-base font-semibold text-ink"
        >
          {team}
        </Text>
        <Text
          maxFontSizeMultiplier={LINE_SCALE}
          className="text-base font-semibold text-ink"
        >
          {score} <Text className="text-sm font-normal text-muted">{note}</Text>
        </Text>
      </View>
    ))}
  </View>
);

export default InningsLines;
