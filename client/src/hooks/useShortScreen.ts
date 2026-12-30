import { useWindowDimensions } from "react-native";

/** True on phones too short for the full layout of the live screen. */
export const useShortScreen = (): boolean => useWindowDimensions().height < 720;
