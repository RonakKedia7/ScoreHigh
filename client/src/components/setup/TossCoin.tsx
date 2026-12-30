import { LIGHT } from "@/constants/colors";
import Text from "@/components/ui/Text";
import { tapFeedback } from "@/utils/haptics";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

const SIZE = 60;
const FLIGHT = 600;
const HALF_TURNS = 6;

/** Three stumps and their bails, struck in brass. */
const Coin = () => (
  <Svg width={SIZE} height={SIZE + 4} viewBox="0 0 76 81">
    <Circle cx={38} cy={43} r={36} fill={LIGHT.brassDark} />
    <Circle cx={38} cy={38} r={36} fill={LIGHT.brassLight} />
    <Circle
      cx={38}
      cy={38}
      r={30}
      fill="none"
      stroke={LIGHT.brassDark}
      strokeWidth={1.5}
      strokeDasharray="2 3"
    />
    <Path
      d="M27 29v26M38 29v26M49 29v26M28 22h6M42 22h6"
      stroke={LIGHT.brassDark}
      strokeWidth={4}
      strokeLinecap="round"
    />
  </Svg>
);

type TossCoinProps = {
  /** Called at once with the side that comes up, before the coin lands. */
  onFlip: (first: boolean) => void;
  onLand: () => void;
};

/** A real toss, for when nobody has a coin. */
const TossCoin = ({ onFlip, onLand }: TossCoinProps) => {
  const still = useReducedMotion();
  const flight = useSharedValue(0);
  const landing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [flying, setFlying] = useState(false);
  useEffect(() => () => clearTimeout(landing.current), []);

  const flip = () => {
    if (flying) return;
    onFlip(Math.random() < 0.5);
    if (still) return onLand();
    setFlying(true);
    flight.value = 0;
    flight.value = withTiming(1, {
      duration: FLIGHT,
      easing: Easing.linear,
    });
    // A plain timer, so that no animation problem can hide the result.
    landing.current = setTimeout(() => {
      setFlying(false);
      onLand();
    }, FLIGHT);
  };

  const coinStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -44 * Math.sin(Math.PI * flight.value) },
      {
        scaleY: Math.max(
          0.06,
          Math.abs(Math.cos(Math.PI * HALF_TURNS * flight.value)),
        ),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Flip the coin"
      onPressIn={tapFeedback}
      onPress={flip}
      className="flex-row items-center gap-4 active:opacity-80"
    >
      <Animated.View style={coinStyle}>
        <Coin />
      </Animated.View>
      <View className="flex-1">
        <Text className="text-base font-semibold text-leaf">Flip the Coin</Text>
        <Text className="text-sm text-muted">
          Or pick the winner below, if you have tossed already.
        </Text>
      </View>
    </Pressable>
  );
};

export default TossCoin;
