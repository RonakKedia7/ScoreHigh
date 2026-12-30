import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { count, partnerships, type Innings } from "@scorehigh/engine";
import { ordinal } from "@scorehigh/engine/display";
import { View } from "react-native";

type PartnershipChartProps = { innings: Innings; color: string };

/** "Sam & Noor", or "Sam, Noor & Ali" when someone retired hurt. */
const together = (names: string[]) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;

/** A bar for each partnership, in the order they were made. */
const PartnershipChart = ({ innings, color }: PartnershipChartProps) => {
  const stands = partnerships(innings);
  if (stands.length === 0) return null;
  const longest = Math.max(1, ...stands.map(({ runs }) => runs));
  return (
    <Section title="Partnerships">
      <View className="gap-4">
        {stands.map(({ wicket, names, runs, balls, unbroken }) => (
          <View
            key={wicket}
            accessible
            accessibilityLabel={`${ordinal(wicket)} wicket, ${together(names)}, ${count(runs, "run")} from ${count(balls, "ball")}${unbroken ? ", unbroken" : ""}`}
          >
            <View className="flex-row items-baseline gap-3">
              <Text className="flex-1 text-base text-ink">
                {together(names)}
              </Text>
              <Text className="text-sm text-muted">
                <Text className="text-base font-semibold text-ink">
                  {runs}
                  {unbroken ? "*" : ""}
                </Text>{" "}
                ({balls})
              </Text>
            </View>
            <View className="mt-1.5 flex-row items-center gap-3">
              <Text className="min-w-[32px] text-sm text-muted">
                {ordinal(wicket)}
              </Text>
              <View className="h-3 flex-1">
                <View
                  className="h-full rounded-r-[4px]"
                  style={{
                    width: `${(runs / longest) * 100}%`,
                    backgroundColor: color,
                  }}
                />
              </View>
            </View>
          </View>
        ))}
      </View>
    </Section>
  );
};

export default PartnershipChart;
