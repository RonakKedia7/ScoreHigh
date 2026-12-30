import { LIGHT } from "@/constants/colors";
import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import LogoMark from "./LogoMark";

// Small moments in a match. Each plays once when it appears, never takes a
// touch, and ends as a still picture. With reduced motion, only that is shown.

const usePlayOnce = (duration: number) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [duration, progress]);
  return progress;
};

/** Comes down on the page like a rubber stamp. */
export const Stamp = ({ children }: { children: ReactNode }) => {
  const progress = usePlayOnce(200);
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, progress.value * 3),
    transform: [
      { scale: 1.9 - 0.9 * progress.value },
      { rotate: `${-12 * (1 - progress.value)}deg` },
    ],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
};

/** A brass glow behind a row, which fades away. */
export const Glow = () => {
  const progress = usePlayOnce(1400);
  const style = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - progress.value),
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: LIGHT.brassLight },
        style,
      ]}
    />
  );
};

/** For a win: the ball rolls in, and brass lines run out from it. */
export const Laurels = () => {
  const progress = usePlayOnce(700);
  const ball = useAnimatedStyle(() => ({
    transform: [
      { scale: 0.4 + 0.6 * progress.value },
      { rotate: `${360 * progress.value}deg` },
    ],
  }));
  const line = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));
  const rule = (side: "left" | "right") => (
    <Animated.View style={[{ width: 72, transformOrigin: side }, line]}>
      <View className="h-[3px] border-y border-brass" />
    </Animated.View>
  );
  return (
    <View
      pointerEvents="none"
      className="flex-row items-center justify-center gap-3 pb-1"
    >
      {rule("right")}
      <Animated.View style={ball}>
        <LogoMark size={44} />
      </Animated.View>
      {rule("left")}
    </View>
  );
};
