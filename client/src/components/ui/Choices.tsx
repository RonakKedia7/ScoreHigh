import { Pressable, Text, View } from "react-native";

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
  <View className={`flex-row gap-3 ${fill ? "" : "flex-wrap"}`}>
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Pressable
          key={String(option.value)}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          onPress={() => onChange(option.value)}
          className={`items-center justify-center rounded-2xl border px-4 py-3 ${
            fill ? "flex-1" : ""
          } ${
            selected
              ? "border-primary bg-primary/15"
              : "border-border-light bg-background"
          }`}
        >
          <Text
            numberOfLines={1}
            className={`text-base font-bold ${
              selected ? "text-primary" : "text-text-primary"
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
