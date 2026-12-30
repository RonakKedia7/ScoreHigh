import { LIGHT } from "@/constants/colors";
import { SANS } from "@/constants/fonts";
import { LINE_SCALE, TIGHT_SCALE } from "@/constants/textScale";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, {
  FadeInUp,
  LayoutAnimationConfig,
} from "react-native-reanimated";

const HEIGHTS = { large: 62, medium: 44, small: 30 };
const GAP = 3;

type NumberPlatesProps = {
  /** Digits, with an optional slash, such as 142/3. */
  value: string;
  /** What a screen reader says for it. */
  label: string;
  size: keyof typeof HEIGHTS;
  /** Plates get narrower, but never shorter, to fit in this. */
  maxWidth?: number;
  /** The colour of the slash, which has no plate behind it. */
  slashColor: string;
};

/**
 * A score hung plate by plate, as on a scoreboard at the ground. Only the plates
 * that change drop in. The number is right from the first frame.
 */
const NumberPlates = ({
  value,
  label,
  size,
  maxWidth = Infinity,
  slashColor,
}: NumberPlatesProps) => {
  const { fontScale } = useWindowDimensions();
  const limit = size === "small" ? LINE_SCALE : TIGHT_SCALE;
  const height = HEIGHTS[size] * Math.min(Math.max(fontScale, 1), limit);

  const groups = value.split("/");
  const digits = groups.join("").length;
  const slash = height * 0.36;
  const room = maxWidth - (groups.length - 1) * (slash + GAP) - digits * GAP;
  const width = Math.min(height * 0.72, room / digits);
  const font = {
    // The plates have already grown with the phone's text size.
    fontSize: Math.min(height * 0.68, width * 1.3),
    fontFamily: SANS,
    fontVariant: ["tabular-nums" as const],
  };

  return (
    <View
      accessible
      accessibilityLiveRegion={size === "small" ? "none" : "polite"}
      accessibilityLabel={label}
      className="flex-row items-center"
      style={{ gap: GAP, height }}
    >
      <LayoutAnimationConfig skipEntering>
        {groups.flatMap((group, groupIndex) => [
          groupIndex > 0 ? (
            <Text
              key={`slash-${groupIndex}`}
              allowFontScaling={false}
              style={{
                ...font,
                width: slash,
                textAlign: "center",
                fontWeight: "600",
                color: slashColor,
              }}
            >
              /
            </Text>
          ) : null,
          ...[...group].map((digit, index) => {
            // Counted from the right, so the units plate stays the units plate.
            const place = `${groupIndex}-${group.length - index}`;
            return (
              <View
                key={place}
                className="overflow-hidden rounded-[5px] bg-pavilion"
                style={{ width, height }}
              >
                {/* A new key when the digit changes, so the new one drops in. */}
                <Animated.View
                  key={digit}
                  entering={FadeInUp.duration(160)}
                  style={{ flex: 1 }}
                >
                  <View className="flex-1 items-center justify-center rounded-[5px] border border-ivory/20 bg-board">
                    {size === "small" ? null : (
                      <>
                        <View className="absolute left-1.5 top-1 size-1 rounded-full bg-brass" />
                        <View className="absolute right-1.5 top-1 size-1 rounded-full bg-brass" />
                      </>
                    )}
                    <Text
                      allowFontScaling={false}
                      style={{
                        ...font,
                        fontWeight: "700",
                        color: LIGHT.ivory,
                      }}
                    >
                      {digit}
                    </Text>
                  </View>
                </Animated.View>
              </View>
            );
          }),
        ])}
      </LayoutAnimationConfig>
    </View>
  );
};

export default NumberPlates;
