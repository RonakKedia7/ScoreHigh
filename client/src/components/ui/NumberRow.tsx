import type { ComponentProps } from "react";
import { View } from "react-native";
import Stepper from "./Stepper";
import Text from "./Text";

/** A setting with a small number, in line with the switches. */
const NumberRow = (props: ComponentProps<typeof Stepper>) => (
  // On a narrow phone, a long label gets a line of its own.
  <View className="flex-row flex-wrap items-center justify-end gap-x-3 gap-y-1 border-b border-rule py-2">
    <View className="min-w-[110px] flex-1">
      <Text className="text-base text-ink">{props.label}</Text>
    </View>
    <Stepper {...props} />
  </View>
);

export default NumberRow;
