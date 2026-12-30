import { LINE_SCALE } from "@/constants/textScale";
import { Pressable, View } from "react-native";
import Text from "./Text";

type Option<T> = { value: T; label: string };

type ChoicesProps<T> = {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Equal widths, this many to a row. Without it, options wrap to fit. */
  columns?: number;
};

const inRows = <T,>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, row) =>
    items.slice(row * size, (row + 1) * size),
  );

/** Pick one of a few options. */
const Choices = <T extends string | number | boolean>({
  options,
  value,
  onChange,
  columns,
}: ChoicesProps<T>) => {
  const choice = (option: Option<T>) => {
    const selected = option.value === value;
    return (
      <Pressable
        key={String(option.value)}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => onChange(option.value)}
        className={`min-h-[48px] items-center justify-center rounded-control border py-2.5 active:opacity-80 ${
          columns ? "flex-1 px-1" : "min-w-[48px] max-w-full px-4"
        } ${selected ? "border-forest bg-forest" : "border-ruleDark bg-paper"}`}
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
      </Pressable>
    );
  };

  if (!columns) {
    return (
      <View className="flex-row flex-wrap gap-2">{options.map(choice)}</View>
    );
  }
  return (
    <View className="gap-2">
      {inRows(options, columns).map((row, index) => (
        <View key={index} className="flex-row gap-2">
          {row.map(choice)}
          {/* Keeps a short last row in line with the others. */}
          {Array.from({ length: columns - row.length }, (_, gap) => (
            <View key={gap} className="flex-1 border border-transparent px-1" />
          ))}
        </View>
      ))}
    </View>
  );
};

export default Choices;
