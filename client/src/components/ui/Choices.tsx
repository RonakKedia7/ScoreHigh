import { Pressable, View } from "react-native";
import Text from "./Text";

type ChoicesProps<T> = {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  /** Share the row equally instead of wrapping. */
  fill?: boolean;
};

/** Pick one of a few options. */
const Choices = <T extends string | number | boolean>({
  options,
  value,
  onChange,
  fill = false,
}: ChoicesProps<T>) => (
  <View className={`flex-row gap-2 ${fill ? "" : "flex-wrap"}`}>
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Pressable
          key={String(option.value)}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          onPress={() => onChange(option.value)}
          className={`active:opacity-80 min-h-[48px] min-w-[48px] items-center justify-center rounded-control border py-2.5 ${
            fill ? "flex-1 px-1" : "px-4"
          } ${selected ? "border-forest bg-forest" : "border-ruleDark bg-paper"}`}
        >
          <Text
            numberOfLines={1}
            className={`text-base font-semibold ${
              selected ? "text-ivory" : "text-ink"
            }`}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export default Choices;
