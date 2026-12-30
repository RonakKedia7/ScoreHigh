import { LINE_SCALE } from "@/constants/textScale";
import { useWindowDimensions } from "react-native";

/** True when the live screen can't fit its full layout, as large text needs room. */
export const useShortScreen = (): boolean => {
  const { height, fontScale } = useWindowDimensions();
  return height < 720 * Math.min(Math.max(fontScale, 1), LINE_SCALE);
};
