import { Colors } from "@/constants/colors";
import type { MatchListItem } from "@/storage";
import { Ionicons } from "@expo/vector-icons";
import Text from "@/components/ui/Text";
import { Pressable, View } from "react-native";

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
    <View className="mb-3 flex-row items-center rounded-card border border-rule bg-paper">
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        className="active:opacity-80 flex-1 py-4 pl-4"
      >
        <Text numberOfLines={1} className="text-lg font-semibold text-ink">
          {teamA.name} vs {teamB.name}
        </Text>
        {summary.innings.map((innings, index) => (
          <Text key={index} className="mt-1 text-sm text-muted">
            {innings.round > 0 ? "Super Over: " : ""}
            {innings.teamName} {innings.runs}/{innings.wickets} ({innings.overs}
            )
          </Text>
        ))}
        <Text
          className={`mt-2 text-xs font-bold ${
            summary.finished ? "text-forest" : "text-ball"
          }`}
        >
          {summary.result ?? "In progress, tap to continue"}
        </Text>
        <Text className="mt-1 text-xs text-muted">
          {date} · {match.rules.oversPerInnings} overs
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${teamA.name} vs ${teamB.name}`}
        onPress={onDelete}
        className="active:opacity-60 size-14 items-center justify-center"
      >
        <Ionicons name="trash-outline" size={20} color={Colors.muted} />
      </Pressable>
    </View>
  );
};

export default MatchListRow;
