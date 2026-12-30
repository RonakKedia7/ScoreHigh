import { LINE_SCALE } from "@/constants/textScale";
import { View } from "react-native";
import Plate from "./Plate";
import Text from "./Text";

type Option<T> = { value: T; label: string };

type ChoicesProps<T> = {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Equal widths, this many to a row. Without it, options wrap to fit. */
  columns?: number;
};

// A shallow tray: its top edge is in shadow.
const RACK =
  "gap-1.5 rounded-control border border-rule border-t-[3px] border-t-ruleDark bg-tray p-1.5";

const inRows = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, row) =>
    items.slice(row * size, (row + 1) * size),
  );

/** Pick one of a few: plates on a rack, with the picked one pressed in. */
const Choices = <T extends string | number | boolean>({
  options,
  value,
  onChange,
  columns,
}: ChoicesProps<T>) => {
  const choice = (option: Option<T>) => {
    const selected = option.value === value;
    return (
      <Plate
        key={String(option.value)}
        pins
        down={selected}
        look={selected ? "green" : "paper"}
        accessibilityState={{ selected }}
        onPress={() => onChange(option.value)}
        className={`min-h-[52px] ${
          columns ? "flex-1" : "min-w-[52px] max-w-full"
        }`}
        faceClassName={`pb-2 pt-3 ${columns ? "px-0.5" : "px-4"}`}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={columns ? LINE_SCALE : undefined}
          adjustsFontSizeToFit={columns !== undefined}
          minimumFontScale={0.75}
          className={`text-base font-semibold ${
            selected ? "text-ivory" : "text-ink"
          }`}
        >
          {option.label}
        </Text>
      </Plate>
    );
  };

  if (!columns) {
    return (
      <View className={`max-w-full flex-row flex-wrap self-start ${RACK}`}>
        {options.map(choice)}
      </View>
    );
  }
  return (
    <View className={RACK}>
      {inRows(options, columns).map((row, index) => (
        <View key={index} className="flex-row gap-1.5">
          {row.map(choice)}
          {/* Keeps a short last row in line with the others. */}
          {Array.from({ length: columns - row.length }, (_, gap) => (
            <View key={gap} className="flex-1" />
          ))}
        </View>
      ))}
    </View>
  );
};

export default Choices;
