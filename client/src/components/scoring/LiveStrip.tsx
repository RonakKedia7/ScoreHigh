import Text from "@/components/ui/Text";
import { LIGHT } from "@/constants/colors";
import type { LiveStatus } from "@/sharing/uploader";
import { useMatchStore } from "@/stores/useMatchStore";
import { useSharing } from "@/stores/useSharing";
import { liveStatusLabel } from "@/utils/liveStatusText";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable } from "react-native";

const ICONS: Record<LiveStatus["type"], keyof typeof Ionicons.glyphMap> = {
  starting: "radio-outline",
  live: "radio",
  waiting: "cloud-offline-outline",
  paused: "alert-circle-outline",
};

/** One line below the title while the match is shared, and nothing otherwise. */
const LiveStrip = () => {
  const router = useRouter();
  const matchId = useMatchStore((s) => s.current?.state.match.id);
  const status = useSharing((s) =>
    matchId ? s.byMatch[matchId]?.status : undefined,
  );
  if (!status) return null;
  const label = liveStatusLabel(status);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. Open the live page settings`}
      // Slim, so it leaves the score its room, but as easy to press as the rest.
      hitSlop={{ top: 10, bottom: 10, left: 24, right: 24 }}
      onPress={() => router.navigate("/share-live")}
      className="flex-row items-center justify-center gap-1.5 self-center pb-1.5 active:opacity-60"
    >
      <Ionicons
        name={ICONS[status.type]}
        size={15}
        color={status.type === "live" ? LIGHT.brassLight : LIGHT.ivory}
      />
      <Text className="text-sm font-semibold text-ivory">{label}</Text>
    </Pressable>
  );
};

export default LiveStrip;
