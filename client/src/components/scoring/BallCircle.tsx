import { ballLabel, type ScoredDelivery } from "@/domain";
import { Text, View } from "react-native";

const styleFor = ({ delivery, wicket }: ScoredDelivery) => {
  if (wicket) return "bg-danger border-danger-dark";
  const { kind, runs } = delivery;
  const extra =
    kind !== "fair" || ("runsFrom" in delivery && delivery.runsFrom !== "bat");
  if (extra) return "bg-warning border-warning-dark";
  if (runs && runs.ran === 0 && runs.boundary > 0) {
    return "bg-secondary border-secondary-700";
  }
  return null;
};

const BallCircle = ({ ball }: { ball: ScoredDelivery }) => {
  const style = styleFor(ball);
  const label = ballLabel(ball);
  return (
    <View
      className={`size-[46px] items-center justify-center rounded-full border ${
        style ?? "border-border-light bg-surface"
      }`}
    >
      <Text
        maxFontSizeMultiplier={1.1}
        className={`font-black ${label.length > 3 ? "text-xs" : "text-base"} ${
          style ? "text-text-inverse" : "text-text-primary"
        }`}
      >
        {label}
      </Text>
    </View>
  );
};

export default BallCircle;
