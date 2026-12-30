import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import LogoMark from "./LogoMark";
import Text from "./Text";
import Turf from "./Turf";

/** The same size as `imageWidth` in app.json, so the ball doesn't jump. */
const MARK = 160;
const SHOWN_FOR = 1100;
const FADE = 220;

// Only when the app starts, not if the layout is ever drawn again.
let hasPlayed = false;

/** Takes over from the phone's own splash: the ball spins and the name appears. */
const BrandSplash = () => {
  const [visible, setVisible] = useState(!hasPlayed);
  const entrance = useSharedValue(0);
  const cover = useSharedValue(1);

  useEffect(() => {
    if (hasPlayed) return;
    entrance.value = withTiming(1, {
      duration: 750,
      easing: Easing.out(Easing.cubic),
    });
    cover.value = withDelay(SHOWN_FOR, withTiming(0, { duration: FADE }));
    // A plain timer, so that no animation problem can ever block the app.
    const timer = setTimeout(() => {
      hasPlayed = true;
      setVisible(false);
    }, SHOWN_FOR + FADE);
    return () => clearTimeout(timer);
  }, [cover, entrance]);

  const coverStyle = useAnimatedStyle(() => ({ opacity: cover.value }));
  const turfStyle = useAnimatedStyle(() => ({ opacity: entrance.value }));
  const ballStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${entrance.value * 360}deg` }],
  }));
  const nameStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entrance.value, [0.4, 1], [0, 1], "clamp"),
    transform: [{ translateY: interpolate(entrance.value, [0, 1], [18, 0]) }],
  }));

  if (!visible) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, coverStyle]}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="flex-1 items-center justify-center bg-pavilion"
      >
        <Animated.View style={[StyleSheet.absoluteFill, turfStyle]}>
          <Turf />
        </Animated.View>
        <Animated.View style={ballStyle}>
          <LogoMark size={MARK} />
        </Animated.View>
        {/* Out of the flow, so the ball stays exactly in the middle. */}
        <View
          className="absolute inset-x-0 top-1/2"
          style={{ marginTop: MARK / 2 }}
        >
          <Animated.View style={[{ alignItems: "center" }, nameStyle]}>
            <Text
              heading
              maxFontSizeMultiplier={1}
              className="mt-5 text-2xl text-ivory"
            >
              ScoreHigh
            </Text>
            <View className="my-3 h-px w-12 bg-brass" />
            <Text maxFontSizeMultiplier={1} className="text-sm text-brassLight">
              The cricket scorebook
            </Text>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
};

export default BrandSplash;
