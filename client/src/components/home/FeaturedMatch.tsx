import { LINE_SCALE, TIGHT_SCALE } from "@/constants/textScale";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Text from "@/components/ui/Text";
import { useColors } from "@/hooks/useTheme";
import { count } from "@/domain";
import type { Featured } from "@/hooks/useSavedMatches";
import { inningsLines, matchName } from "@/utils/matchListText";
import { View } from "react-native";

type FeaturedMatchProps = {
  featured: Featured;
  onOpen: () => void;
  onDelete: () => void;
};

/** The match to carry on with, the latest side to bat standing out. */
const FeaturedMatch = ({ featured, onOpen, onDelete }: FeaturedMatchProps) => {
  const colors = useColors();
  const { item, situation } = featured;
  const lines = inningsLines(item);
  const batting = item.summary.innings.length - 1;
  return (
    <View>
      <View className="-mr-2 -mt-2 flex-row items-center justify-between">
        <Text maxFontSizeMultiplier={LINE_SCALE} className="text-sm text-muted">
          <Text className="font-semibold text-danger">In progress</Text> ·{" "}
          {count(item.match.rules.oversPerInnings, "over")}
        </Text>
        <IconButton
          icon="trash-outline"
          color={colors.muted}
          label={`Delete ${matchName(item)}`}
          onPress={onDelete}
        />
      </View>
      {lines.map(({ team, score, note }, index) => {
        const isBatting = index === batting;
        return (
          <View key={index} className="flex-row items-baseline gap-3 py-0.5">
            <Text
              heading={isBatting}
              numberOfLines={1}
              maxFontSizeMultiplier={LINE_SCALE}
              className={`flex-1 ${isBatting ? "text-xl text-ink" : "text-base text-muted"}`}
            >
              {team}
            </Text>
            <Text
              maxFontSizeMultiplier={isBatting ? TIGHT_SCALE : LINE_SCALE}
              className={
                isBatting
                  ? "text-2xl font-semibold text-ink"
                  : "text-base text-muted"
              }
            >
              {score}
              <Text className="text-base font-normal text-muted"> {note}</Text>
            </Text>
          </View>
        );
      })}
      {situation ? (
        <Text className="mt-1.5 text-base text-ink">{situation}</Text>
      ) : null}
      <Button label="Continue Scoring" className="mt-4" onPress={onOpen} />
    </View>
  );
};

export default FeaturedMatch;
