import { Stamp } from "@/components/ui/Moments";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type BatterSlipProps = {
  name: string;
  note: string;
  runs: number;
  balls: number;
  /** Marks the entry with the red W of a scorebook. */
  out?: boolean;
};

/** One batter's entry, as it stands in the book. */
const BatterSlip = ({
  name,
  note,
  runs,
  balls,
  out = false,
}: BatterSlipProps) => (
  <View
    accessible
    className="mb-6 flex-row items-center gap-3 border-y border-rule py-2.5"
  >
    {out ? (
      <Stamp>
        <View className="size-10 items-center justify-center bg-ball">
          <Text maxFontSizeMultiplier={1.1} className="font-bold text-ivory">
            W
          </Text>
        </View>
      </Stamp>
    ) : null}
    <View className="flex-1">
      <Text className="text-base font-semibold text-ink">{name}</Text>
      <Text className={`text-sm ${out ? "text-danger" : "text-muted"}`}>
        {note}
      </Text>
    </View>
    <Text className="text-lg font-semibold text-ink">
      {runs} <Text className="text-base font-normal text-muted">({balls})</Text>
    </Text>
  </View>
);

export default BatterSlip;
