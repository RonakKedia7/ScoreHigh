import { Colors } from "@/constants/colors";
import type { MatchState } from "@/domain";
import { scorecardHtml } from "@/utils/scorecardHtml";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import { useRouter } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";

const ScorecardHeader = ({ state }: { state: MatchState }) => {
  const router = useRouter();

  const handleShare = async () => {
    try {
      await Print.printAsync({ html: scorecardHtml(state) });
    } catch (error) {
      console.error("Couldn't print the scorecard", error);
      Alert.alert("Couldn't open printing", "Please try again.");
    }
  };

  return (
    <View className="flex-row items-center justify-between border border-border-light bg-surface px-4 py-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        className="size-11 items-center justify-center rounded-card"
      >
        <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
      </Pressable>
      <Text className="text-lg font-black text-text-primary">Scorecard</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Print or save as PDF"
        onPress={handleShare}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        className="size-11 items-center justify-center rounded-full bg-primary"
      >
        <Ionicons name="share-outline" size={18} color={Colors.text.inverse} />
      </Pressable>
    </View>
  );
};

export default ScorecardHeader;
