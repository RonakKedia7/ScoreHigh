import FeaturedMatch from "@/components/home/FeaturedMatch";
import Ground from "@/components/home/Ground";
import MatchListRow from "@/components/home/MatchListRow";
import Button from "@/components/ui/Button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import LogoMark from "@/components/ui/LogoMark";
import Text from "@/components/ui/Text";
import { useSavedMatches } from "@/hooks/useSavedMatches";
import type { MatchListItem } from "@/storage";
import { useMatchStore } from "@/stores/useMatchStore";
import { useSharing } from "@/stores/useSharing";
import { confirm } from "@/utils/confirm";
import { matchName } from "@/utils/matchListText";
import { useRouter } from "expo-router";
import { SectionList, View } from "react-native";
import NumberPlates from "@/components/ui/NumberPlates";
import { LIGHT } from "@/constants/colors";
import Page from "@/components/ui/Page";

export default function HomeScreen() {
  const router = useRouter();
  const openMatch = useMatchStore((s) => s.openMatch);
  const { matches, error, setError, remove } = useSavedMatches();

  const handleOpen = ({ match }: MatchListItem) => {
    const opened = openMatch(match.id);
    if (opened.ok) router.navigate("/scoring");
    else setError(opened.reason);
  };

  const handleDelete = (item: MatchListItem) =>
    confirm(
      "Delete match?",
      useSharing.getState().byMatch[item.match.id]
        ? `${matchName(item)} will be deleted for good, and its live page will be removed for everyone.`
        : `${matchName(item)} will be deleted for good.`,
      "Delete",
      () => remove(item.match.id),
    );

  const featured = matches?.featured;
  const sections = [
    { title: "Also in Progress", data: matches?.unfinished ?? [] },
    { title: "Completed Matches", data: matches?.finished ?? [] },
  ].filter(({ data }) => data.length > 0);

  return (
    <Page>
      <Header>
        <View className="flex-row items-center justify-between pb-2 pl-5 pr-2 pt-3">
          <View className="flex-1 flex-row items-center gap-3">
            <LogoMark size={40} />
            <Text
              heading
              accessibilityRole="header"
              numberOfLines={1}
              className="shrink text-2xl text-ivory"
            >
              ScoreHigh
            </Text>
          </View>
          <IconButton
            icon="settings-outline"
            label="Settings"
            onPress={() => router.navigate("/settings")}
          />
        </View>
      </Header>

      <SectionList
        sections={sections}
        keyExtractor={({ match }) => match.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={
          <>
            {/* Keeps the green going when the list is pulled down. */}
            <View className="absolute inset-x-0 -top-[600px] h-[600px] bg-pavilion" />
            <Ground />
            <View className="-mt-[76px] px-4">
              <ErrorBanner message={error} />
              {/* Always a card here, because it is what stands on the ground. */}
              {matches ? (
                <View className="rounded-card border border-rule bg-paper p-4 shadow-card">
                  {featured ? (
                    <FeaturedMatch
                      featured={featured}
                      onOpen={() => handleOpen(featured.item)}
                      onDelete={() => handleDelete(featured.item)}
                    />
                  ) : (
                    <View>
                      {/* A board with nothing on it yet. */}
                      <View
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        className="mb-4 items-center rounded-control border border-brass bg-pavilion py-4"
                      >
                        <NumberPlates
                          size="medium"
                          value="0/0"
                          label=""
                          slashColor={LIGHT.ivory}
                        />
                      </View>
                      <Text heading className="text-xl text-ink">
                        {sections.length > 0
                          ? "No match in progress"
                          : "No matches yet"}
                      </Text>
                      <Text className="mt-1.5 text-base text-muted">
                        Start one, and every ball is saved on this phone. You
                        don&apos;t need a connection.
                      </Text>
                    </View>
                  )}
                </View>
              ) : null}
            </View>
          </>
        }
        renderSectionHeader={({ section }) => (
          <Text
            heading
            accessibilityRole="header"
            className="mx-4 mt-7 border-b border-ink pb-1.5 text-lg text-ink"
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <MatchListRow
            item={item}
            onOpen={() => handleOpen(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
      />

      <View className="border-t border-rule px-4 py-3">
        <Button
          label="New Match"
          // Only one main action: carrying on comes first if there is a match.
          variant={featured ? "plain" : "primary"}
          onPress={() => router.navigate("/new-match")}
        />
      </View>
    </Page>
  );
}
