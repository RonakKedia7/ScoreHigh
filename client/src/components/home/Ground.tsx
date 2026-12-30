import Turf from "@/components/ui/Turf";
import { View } from "react-native";

/** The outfield and its boundary rope, seen from the pavilion. */
const Ground = () => (
  <View
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    className="h-[132px] items-center overflow-hidden bg-pavilion"
  >
    <Turf />
    <View
      className="absolute top-3 size-[210px] rounded-full border border-ivory/50 bg-forest/60"
      style={{ transform: [{ scaleX: 2 }] }}
    />
  </View>
);

export default Ground;
