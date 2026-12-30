import MatchListRow from "@/components/home/MatchListRow";
import Button from "@/components/ui/Button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { getMatchRepository, type MatchListItem } from "@/storage";
import { useMatchStore } from "@/stores/useMatchStore";
import { confirm } from "@/utils/confirm";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const messageOf = (error: unknown) =>
  `Couldn't read your matches. ${error instanceof Error ? error.message : ""}`;

export default function HomeScreen() {
  const router = useRouter();
  const openMatch = useMatchStore((s) => s.openMatch);
  const [matches, setMatches] = useState<MatchListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    try {
      setMatches(getMatchRepository().list());
      setError(null);
    } catch (cause) {
      setError(messageOf(cause));
    }
  }, []);
  useFocusEffect(refresh);

  const handleOpen = (id: string) => {
    const opened = openMatch(id);
    if (opened.ok) router.push("/scoring");
    else setError(opened.reason);
  };

  const handleDelete = ({ match }: MatchListItem) =>
    confirm(
      "Delete match?",
      `${match.teams.teamA.name} vs ${match.teams.teamB.name} will be deleted for good.`,
      "Delete",
      () => {
        try {
          getMatchRepository().remove(match.id);
          refresh();
        } catch (cause) {
          setError(messageOf(cause));
        }
      },
    );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="px-4 pb-4 pt-3">
        <Text
          accessibilityRole="header"
          className="text-4xl font-black tracking-tight text-text-primary"
        >
          Matches
        </Text>
        <View className="mt-3 flex-row items-center gap-2">
          <View className="h-2 w-2 rounded-full bg-primary" />
          <View className="h-[2px] flex-1 rounded-full bg-primary/30" />
        </View>
      </View>

      <FlatList
        data={matches}
        keyExtractor={({ match }) => match.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListHeaderComponent={<ErrorBanner message={error} />}
        ListEmptyComponent={
          error ? undefined : (
            <Text className="mt-10 text-center text-base text-text-secondary">
              No matches yet. Start one and it is saved on this phone after
              every ball.
            </Text>
          )
        }
        renderItem={({ item }) => (
          <MatchListRow
            item={item}
            onOpen={() => handleOpen(item.match.id)}
            onDelete={() => handleDelete(item)}
          />
        )}
      />

      <View className="border-t border-border-light px-4 py-4">
        <Button label="New Match" onPress={() => router.push("/new-match")} />
      </View>
    </SafeAreaView>
  );
}
