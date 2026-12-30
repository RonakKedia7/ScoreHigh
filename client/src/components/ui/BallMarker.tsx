import { ballLabel, type ScoredDelivery } from "@/domain";
import { View } from "react-native";
import Text from "./Text";

const styleFor = ({ delivery, wicket }: ScoredDelivery) => {
  if (wicket) return { box: "border-ball bg-ball", text: "text-ivory" };
  const { kind, runs } = delivery;
  const extra =
    kind !== "fair" || ("runsFrom" in delivery && delivery.runsFrom !== "bat");
  if (extra) return { box: "border-brass bg-cream", text: "text-brassDark" };
  if (runs && runs.ran === 0 && runs.boundary > 0) {
    // A six has a brass rim, so it differs from a four by more than its number.
    const rim = runs.boundary === 6 ? "border-2 border-brass" : "border-forest";
    return { box: `${rim} bg-forest`, text: "text-ivory" };
  }
  return { box: "border-ruleDark bg-paper", text: "text-ink" };
};

/** One ball of an over. */
const BallMarker = ({ ball }: { ball: ScoredDelivery }) => {
  const { box, text } = styleFor(ball);
  return (
    <View
      className={`h-9 min-w-9 items-center justify-center rounded-full border px-1.5 ${box}`}
    >
      <Text
        maxFontSizeMultiplier={1.1}
        className={`text-sm font-semibold ${text}`}
      >
        {ballLabel(ball)}
      </Text>
    </View>
  );
};

export default BallMarker;
