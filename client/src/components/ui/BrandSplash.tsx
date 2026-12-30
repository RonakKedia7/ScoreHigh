import { LIGHT } from "@/constants/colors";
import { HEADING } from "@/constants/fonts";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text as NativeText,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import LogoMark from "./LogoMark";
import Text from "./Text";
import Turf from "./Turf";

/** The same size as `imageWidth` in app.json, so the ball doesn't jump. */
const MARK = 160;
const SHOWN_FOR = 1300;
const HANGING = 950;
const NAME = [..."ScoreHigh"];
const GAP = 3;
const FADE = 220;

// Only when the app starts, not if the layout is ever drawn again.
let hasPlayed = false;

type LetterProps = {
  letter: string;
  index: number;
  entrance: SharedValue<number>;
};

/** One plate of the name, hung just after the one before it. */
const Letter = ({ letter, index, entrance }: LetterProps) => {
  const { width: screen } = useWindowDimensions();
  const width = Math.min(34, (screen - 40) / NAME.length - GAP);
  const from = 0.15 + index * 0.07;
  const style = useAnimatedStyle(() => {
    const hung = interpolate(
      entrance.value,
      [from, from + 0.2],
      [0, 1],
      "clamp",
    );
    return { opacity: hung, transform: [{ translateY: -22 * (1 - hung) }] };
  });
  return (
    <Animated.View style={style}>
      <View
        className="items-center justify-center rounded-[5px] border border-ivory/20 bg-board"
        style={{ width, height: width * 1.4 }}
      >
        <View className="absolute left-1 top-1 size-1 rounded-full bg-brass" />
        <View className="absolute right-1 top-1 size-1 rounded-full bg-brass" />
        <NativeText
          allowFontScaling={false}
          style={{
            color: LIGHT.ivory,
            fontFamily: HEADING,
            fontSize: width * 0.92,
            fontWeight: "600",
          }}
        >
          {letter}
        </NativeText>
      </View>
    </Animated.View>
  );
};

/** Takes over from the phone's own splash: the ball spins while the name is hung. */
const BrandSplash = () => {
  const [visible, setVisible] = useState(!hasPlayed);
  const entrance = useSharedValue(0);
  const cover = useSharedValue(1);

  useEffect(() => {
    if (hasPlayed) return;
    entrance.value = withTiming(1, {
      duration: HANGING,
      easing: Easing.linear,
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
    // Slows down as it comes to rest.
    transform: [{ rotate: `${(1 - (1 - entrance.value) ** 3) * 360}deg` }],
  }));
  const lineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(entrance.value, [0.75, 1], [0, 1], "clamp"),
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
          <View className="mt-6 flex-row justify-center" style={{ gap: GAP }}>
            {NAME.map((letter, index) => (
              <Letter
                key={index}
                letter={letter}
                index={index}
                entrance={entrance}
              />
            ))}
          </View>
          <Animated.View style={[{ alignItems: "center" }, lineStyle]}>
            <Text
              maxFontSizeMultiplier={1}
              className="mt-4 text-sm text-brassLight"
            >
              The cricket scorebook
            </Text>
          </Animated.View>
        </View>
      </View>
    </Animated.View>
  );
};

export default BrandSplash;
