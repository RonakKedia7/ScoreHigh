import type { ScoredDelivery } from "@scorehigh/engine";
import { ballMark, spokenBall } from "@scorehigh/engine/display";
import { View } from "react-native";
import { TIGHT_SCALE } from "@/constants/textScale";
import Text from "./Text";

const styleFor = ({ delivery, wicket }: ScoredDelivery) => {
  if (wicket) return { box: "border-ruleDark bg-ball", text: "text-ivory" };
  const { kind, runs } = delivery;
  const extra =
    kind !== "fair" || ("runsFrom" in delivery && delivery.runsFrom !== "bat");
  if (extra) return { box: "border-ruleDark bg-cream", text: "text-brassDark" };
  if (runs && runs.ran === 0 && runs.boundary > 0) {
    // A six is underlined, so it differs from a four by more than its number.
    const line = runs.boundary === 6 ? "border-b-[3px] border-b-brass" : "";
    return { box: `border-ruleDark bg-forest ${line}`, text: "text-ivory" };
  }
  return { box: "border-ruleDark bg-paper", text: "text-ink" };
};

/** One ball in its box. Boxes overlap by their border, to share one line. */
const BallMarker = ({ ball }: { ball: ScoredDelivery }) => {
  const { box, text } = styleFor(ball);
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
