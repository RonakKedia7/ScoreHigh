import BallMarker from "@/components/ui/BallMarker";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { LINE_SCALE } from "@/constants/textScale";
import { count, type Innings } from "@/domain";
import { overRuns } from "@/utils/inningsText";
import { overBowlers } from "@/utils/scorecardText";
import { useState } from "react";
import { View } from "react-native";

/** Every ball, latest over first. Closed until asked for, as it is long. */
const BallByBall = ({ innings }: { innings: Innings }) => {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button
        variant="plain"
        label="Show Ball by Ball"
        onPress={() => setOpen(true)}
      />
    );
  }
  const latestFirst = innings.overs
    .map((over, index) => ({ over, number: index + 1 }))
    .reverse();
  return (
    <>
      <Section title="Ball by Ball">
        {latestFirst.map(({ over, number }) => (
          <View
            key={number}
            className="flex-row items-stretch border-b border-rule"
          >
            <Text
              accessibilityLabel={`Over ${number}`}
              maxFontSizeMultiplier={LINE_SCALE}
              className="w-9 border-r border-rule py-2.5 text-base font-semibold text-ink"
            >
              {number}
            </Text>
            <View className="flex-1 py-2.5 pl-2.5">
              <View className="mb-2 flex-row items-baseline justify-between gap-3">
                <Text className="shrink text-sm text-muted">
                  {overBowlers(innings, over)}
                </Text>
                <Text className="text-sm font-semibold text-ink">
                  {count(overRuns(over), "run")}
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-y-1.5 pl-px">
                {over.deliveries.map((ball, index) => (
                  <BallMarker key={index} ball={ball} />
                ))}
              </View>
            </View>
          </View>
        ))}
      </Section>
      <Button
        variant="plain"
        label="Hide Ball by Ball"
        onPress={() => setOpen(false)}
      />
    </>
  );
};

export default BallByBall;
