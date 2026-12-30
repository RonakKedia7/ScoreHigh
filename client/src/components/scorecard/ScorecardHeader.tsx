import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import Text from "@/components/ui/Text";
import { resultText, tossText, type MatchState } from "@/domain";
import { useDialog } from "@/stores/useDialog";
import { PDF_MARGINS, scorecardHtml } from "@/utils/scorecardHtml";
import * as Print from "expo-print";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";

type ScorecardHeaderProps = {
  state: MatchState;
  /** The innings tabs, which sit on the green's lower edge. */
  children: ReactNode;
};

/** The teams, toss and result, with a button to print or share the match. */
const ScorecardHeader = ({ state, children }: ScorecardHeaderProps) => {
  const router = useRouter();
  const { teamA, teamB } = state.match.teams;
  const result = resultText(state);

  const handleShare = async () => {
    try {
      await Print.printAsync({
        html: scorecardHtml(state),
        margins: PDF_MARGINS,
      });
    } catch (error) {
      console.error("Couldn't print the scorecard", error);
      useDialog.getState().show({
        title: "Couldn't open printing",
        message: "Please try again.",
      });
    }
  };

  return (
    <Header
      title="Scorecard"
      back={{
        label: "Back",
        onPress: () =>
          router.canGoBack() ? router.back() : router.replace("/"),
      }}
      actions={
        <IconButton
          icon="share-outline"
          label="Print or save as PDF"
          onPress={handleShare}
        />
      }
    >
      <View className="px-5 pb-4 pt-1">
        <Text className="text-base font-semibold text-ivory">
          {result ?? `${teamA.name} vs ${teamB.name}`}
        </Text>
        <Text className="mt-0.5 text-sm text-brassLight">
          {tossText(state.match)}
        </Text>
      </View>
      {children}
    </Header>
  );
};

export default ScorecardHeader;
