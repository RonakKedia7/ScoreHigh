import type { MatchState } from "@/domain";
import { Pressable, ScrollView, Text } from "react-native";

type InningsTabsProps = {
  state: MatchState;
  selected: number;
  onSelect: (index: number) => void;
};

const InningsTabs = ({ state, selected, onSelect }: InningsTabsProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    className="mt-3"
    contentContainerStyle={{ paddingHorizontal: 16, gap: 8, flexGrow: 1 }}
  >
    {state.innings.map(({ round, battingTeam }, index) => {
      const active = index === selected;
      return (
        <Pressable
          key={index}
          accessibilityRole="tab"
          accessibilityState={{ selected: active }}
          onPress={() => onSelect(index)}
          className={`flex-1 items-center justify-center rounded-2xl border px-4 py-2.5 ${
            active
              ? "border-primary bg-primary"
              : "border-border-light bg-surface"
          }`}
        >
          <Text
            numberOfLines={1}
            className={`text-[15px] font-black tracking-wide ${
              active ? "text-text-inverse" : "text-text-primary"
            }`}
          >
            {state.match.teams[battingTeam].name}
            {round > 0 ? " (SO)" : ""}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

export default InningsTabs;
