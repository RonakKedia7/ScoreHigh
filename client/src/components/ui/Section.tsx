import type { ReactNode } from "react";
import { View } from "react-native";
import Text from "./Text";

type SectionProps = { title?: string; children: ReactNode };

/** Part of a page, under a ruled heading like a printed scorecard's. */
const Section = ({ title, children }: SectionProps) => (
  <View className="mb-7">
    {title ? (
      <Text
        heading
        accessibilityRole="header"
        className="mb-3 border-b border-ink pb-1.5 text-lg text-ink"
      >
        {title}
      </Text>
    ) : null}
    {children}
  </View>
);

export default Section;
