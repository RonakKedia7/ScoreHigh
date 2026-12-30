import type { ReactNode } from "react";
import { Modal, Pressable, View } from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DoubleRule from "./DoubleRule";
import Text from "./Text";

type SheetProps = {
  title: string;
  hint?: string;
  onClose: () => void;
  children: ReactNode;
};

/** Slides up from the bottom, where the thumb already is. */
const Sheet = ({ title, hint, onClose, children }: SheetProps) => {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View accessibilityViewIsModal className="flex-1 justify-end">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="absolute inset-0 bg-pavilion/60"
          onPress={onClose}
        />
        <Animated.View entering={SlideInDown.duration(180)}>
          <View
            className="rounded-t-card bg-sheet px-5 pt-5"
            style={{ paddingBottom: bottom + 20 }}
          >
            <Text
              heading
              accessibilityRole="header"
              className="text-xl text-ink"
            >
              {title}
            </Text>
            {hint ? (
              <Text className="mt-1 text-base text-muted">{hint}</Text>
            ) : null}
            <View className="mt-3">
              <DoubleRule />
            </View>
            <View className="mt-4">{children}</View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default Sheet;
