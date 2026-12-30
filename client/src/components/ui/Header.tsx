import { LINE_SCALE } from "@/constants/textScale";
import type { ReactElement, ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconButton from "./IconButton";
import Text from "./Text";
import Turf from "./Turf";

type HeaderProps = {
  title?: string;
  back?: { label: string; onPress: () => void };
  /** Icon buttons on the right. */
  actions?: ReactElement[];
  /** More content on the green. */
  children?: ReactNode;
};

/** The green top of every screen. It also fills the space behind the status bar. */
const Header = ({ title, back, actions = [], children }: HeaderProps) => {
  const { top } = useSafeAreaInsets();
  return (
    <View className="bg-pavilion" style={{ paddingTop: top }}>
      <Turf />
      {back || title ? (
        <View className="min-h-[56px] flex-row items-center px-2">
          <View className="min-w-11 flex-1 flex-row">
            {back ? <IconButton icon="chevron-back" {...back} /> : null}
          </View>
          {title ? (
            <Text
              heading
              accessibilityRole="header"
              numberOfLines={1}
              maxFontSizeMultiplier={LINE_SCALE}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              className="shrink text-xl text-ivory"
            >
              {title}
            </Text>
          ) : null}
          <View
            className="flex-1 flex-row justify-end"
            // Keeps a long title off the buttons.
            style={{ minWidth: Math.max(1, actions.length) * 44 }}
          >
            {actions}
          </View>
        </View>
      ) : null}
      {children}
    </View>
  );
};

export default Header;
