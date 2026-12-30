import MatchListRow from "@/components/home/MatchListRow";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { getMatchRepository, type MatchListItem } from "@/storage";
import { useMatchStore } from "@/stores/useMatchStore";
import { confirm } from "@/utils/confirm";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import Header from "@/components/ui/Header";
import Text from "@/components/ui/Text";
import { FlatList, View } from "react-native";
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
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      className="flex-1 bg-ivory"
    >
      <Header>
        <Text
          serif
          accessibilityRole="header"
          className="px-5 pb-4 pt-5 text-2xl text-ivory"
        >
          Matches
        </Text>
      </Header>

      <FlatList
        data={matches}
        keyExtractor={({ match }) => match.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<ErrorBanner message={error} />}
        ListEmptyComponent={
          error ? undefined : (
            <EmptyState
              title="No matches yet"
              message="Start one and it is saved on this phone after every ball."
            />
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

      <View className="border-t border-rule px-4 py-4">
        <Button label="New Match" onPress={() => router.push("/new-match")} />
      </View>
    </SafeAreaView>
  );
}
