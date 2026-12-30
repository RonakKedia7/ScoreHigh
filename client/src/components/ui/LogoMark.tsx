import { LOGO_SVG } from "@/constants/logo";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";

/** The ScoreHigh ball. The app's name is always next to it, so it isn't read out. */
const LogoMark = ({ size }: { size: number }) => (
  <View
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <SvgXml xml={LOGO_SVG} width={size} height={size} />
  </View>
);

export default LogoMark;
