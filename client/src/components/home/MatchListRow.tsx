import IconButton from "@/components/ui/IconButton";
import Text from "@/components/ui/Text";
import { useColors } from "@/hooks/useTheme";
import { count } from "@scorehigh/engine";
import type { MatchListItem } from "@/storage";
import { inningsLines, matchDate, matchName } from "@/utils/matchListText";
import { Pressable, View } from "react-native";
import ScorePanel from "./ScorePanel";

type MatchListRowProps = {
  item: MatchListItem;
  onOpen: () => void;
  onDelete: () => void;
};

const MatchListRow = ({ item, onOpen, onDelete }: MatchListRowProps) => {
  const colors = useColors();
  const { finished, result } = item.summary;
  const status = result ?? "In progress";
  const details = `${matchDate(item)} · ${count(item.match.rules.oversPerInnings, "over")}`;
  return (
    <View className="mx-4 border-b border-rule">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${matchName(item)}, ${status}, ${details}`}
        onPress={onOpen}
        className="py-3.5 active:opacity-60"
      >
        <ScorePanel lines={inningsLines(item)} />
        <Text
          className={`mt-2 pr-10 text-sm font-semibold ${finished ? "text-leaf" : "text-danger"}`}
        >
          {status}
        </Text>
        <Text className="text-sm text-muted">{details}</Text>
      </Pressable>
      {/* Over the row's empty corner, so the scores reach the edge. */}
      <View className="absolute -right-3 bottom-1">
        <IconButton
          icon="trash-outline"
          color={colors.muted}
          label={`Delete ${matchName(item)}`}
          onPress={onDelete}
        />
      </View>
    </View>
  );
};

export default MatchListRow;
