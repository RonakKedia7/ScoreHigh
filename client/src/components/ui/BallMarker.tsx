import type { ScoredDelivery } from "@scorehigh/engine";
import {
  ballLook,
  ballMark,
  spokenBall,
  type BallLook,
} from "@scorehigh/engine/display";
import { View } from "react-native";
import { TIGHT_SCALE } from "@/constants/textScale";
import Text from "./Text";

const STYLES: Record<BallLook, { box: string; text: string }> = {
  wicket: { box: "border-ruleDark bg-ball", text: "text-ivory" },
  extra: { box: "border-ruleDark bg-cream", text: "text-brassDark" },
  // A six is underlined, so it differs from a four by more than its number.
  six: {
    box: "border-ruleDark bg-forest border-b-[3px] border-b-brass",
    text: "text-ivory",
  },
  four: { box: "border-ruleDark bg-forest", text: "text-ivory" },
  plain: { box: "border-ruleDark bg-paper", text: "text-ink" },
};

/** One ball in its box. Boxes overlap by their border, to share one line. */
const BallMarker = ({ ball }: { ball: ScoredDelivery }) => {
  const { box, text } = STYLES[ballLook(ball)];
  return (
    <View
      accessible
      accessibilityLabel={spokenBall(ball)}
      className={`-ml-px h-10 min-w-9 items-center justify-center border px-1 ${box}`}
    >
      <Text
        maxFontSizeMultiplier={TIGHT_SCALE}
        className={`text-sm font-semibold ${text}`}
      >
        {ballMark(ball)}
      </Text>
    </View>
  );
};

export default BallMarker;
