import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * A screen's background, clear of the phone's edges. The header covers the top.
 * SafeAreaView would do this only after the screen has appeared, and it jumps.
 */
const Page = ({ children }: { children: ReactNode }) => {
  const { left, right, bottom } = useSafeAreaInsets();
  return (
    <View
      className="flex-1 bg-page"
      style={{ paddingLeft: left, paddingRight: right, paddingBottom: bottom }}
    >
      {children}
    </View>
  );
};

export default Page;
