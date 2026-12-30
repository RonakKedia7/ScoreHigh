import { Colors } from "@/constants/colors";
import type { MatchListItem } from "@/storage";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

type MatchListRowProps = {
  item: MatchListItem;
  onOpen: () => void;
  onDelete: () => void;
};

const MatchListRow = ({ item, onOpen, onDelete }: MatchListRowProps) => {
  const { match, summary } = item;
  const { teamA, teamB } = match.teams;
  const date = new Date(match.createdAt).toLocaleDateString();
  return (
    <View className="mb-3 flex-row items-center rounded-3xl border border-border-light bg-surface">
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        className="flex-1 py-4 pl-4"
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <Text
          numberOfLines={1}
          className="text-lg font-black text-text-primary"
        >
          {teamA.name} vs {teamB.name}
        </Text>
        {summary.innings.map((innings, index) => (
          <Text key={index} className="mt-1 text-sm text-text-secondary">
            {innings.round > 0 ? "Super Over: " : ""}
            {innings.teamName} {innings.runs}/{innings.wickets} (
            {innings.overs})
          </Text>
        ))}
        <Text
          className={`mt-2 text-xs font-bold ${
            summary.finished ? "text-success" : "text-primary"
          }`}
        >
          {summary.result ?? "In progress, tap to continue"}
        </Text>
        <Text className="mt-1 text-xs text-text-tertiary">
          {date} · {match.rules.oversPerInnings} overs
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${teamA.name} vs ${teamB.name}`}
        onPress={onDelete}
        className="size-14 items-center justify-center"
        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.text.tertiary} />
      </Pressable>
    </View>
  );
};

export default MatchListRow;
