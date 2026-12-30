import Header from "@/components/ui/Header";
import IconButton from "@/components/ui/IconButton";
import type { MatchState } from "@/domain";
import { useDialog } from "@/stores/useDialog";
import { scorecardHtml } from "@/utils/scorecardHtml";
import * as Print from "expo-print";
import { useRouter } from "expo-router";

const ScorecardHeader = ({ state }: { state: MatchState }) => {
  const router = useRouter();

  const handleShare = async () => {
    try {
      await Print.printAsync({ html: scorecardHtml(state) });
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
    />
  );
};

export default ScorecardHeader;
