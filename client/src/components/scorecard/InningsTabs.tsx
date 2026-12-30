import { LINE_SCALE } from "@/constants/textScale";
import Text from "@/components/ui/Text";
import { formatOvers, type MatchState } from "@/domain";
import { plainOvers } from "@/utils/scorecardText";
import { useRef } from "react";
import {
  Pressable,
  ScrollView,
  View,
  type ScrollViewInstance,
} from "react-native";

type InningsTabsProps = {
  state: MatchState;
  selected: number;
  onSelect: (index: number) => void;
};

/** One tab an innings, on the green. The open one joins the page below. */
const InningsTabs = ({ state, selected, onSelect }: InningsTabsProps) => {
  const scroller = useRef<ScrollViewInstance>(null);
  // Two share the width. With Super Overs there are more, so they scroll.
  const scrolls = state.innings.length > 2;

  const tabs = state.innings.map(
    ({ round, battingTeam, runs, wickets, balls }, index) => {
      const active = index === selected;
      const name = `${round > 0 ? "SO: " : ""}${state.match.teams[battingTeam].name}`;
      const score = `${runs}/${wickets} (${plainOvers(formatOvers(balls))})`;
      return (
        <Pressable
          key={index}
          accessibilityRole="tab"
          accessibilityLabel={`${name}, ${score}`}
          accessibilityState={{ selected: active }}
          onPress={() => onSelect(index)}
          className={`min-h-[58px] items-center justify-center rounded-t-control border-t-[3px] px-3 py-2 ${
            scrolls ? "w-[140px]" : "flex-1"
          } ${active ? "border-brass bg-page" : "border-forest bg-forest/60 active:bg-forest"}`}
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={LINE_SCALE}
            className={`text-sm font-semibold ${active ? "text-ink" : "text-ivory"}`}
          >
            {name}
          </Text>
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={LINE_SCALE}
            className={`text-sm ${active ? "text-muted" : "text-brassLight"}`}
          >
            {score}
          </Text>
        </Pressable>
      );
    },
  );

  if (!scrolls) return <View className="flex-row gap-1.5 px-4">{tabs}</View>;
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6, paddingHorizontal: 16 }}
      // The scorecard opens on the latest innings, which is the last tab.
      onContentSizeChange={() =>
        scroller.current?.scrollToEnd({ animated: false })
      }
    >
      {tabs}
    </ScrollView>
  );
};

export default InningsTabs;
