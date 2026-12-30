import type { MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { makeDelivery, usualRuns } from "@/utils/deliveries";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import ExtrasSheet, { type ExtraKind } from "./ExtrasSheet";

type PadButtonProps = {
  label: string;
  /** What a screen reader says, and what tests look for. */
  name: string;
  onPress: () => void;
  box: string;
  text: string;
};

const PadButton = ({ label, name, onPress, box, text }: PadButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={name}
    onPress={onPress}
    style={({ pressed }) => ({
      opacity: pressed ? 0.8 : 1,
      transform: [{ scale: pressed ? 0.96 : 1 }],
    })}
    className={`items-center justify-center border shadow-card-sm ${box}`}
  >
    <Text maxFontSizeMultiplier={1.1} className={`font-black ${text}`}>
      {label}
    </Text>
  </Pressable>
);

const EXTRAS = {
  wide: { label: "WD", name: "Wide", box: "bg-warning border-warning-dark" },
  noBall: { label: "NB", name: "No ball", box: "bg-warning border-warning-dark" },
  bye: { label: "B", name: "Bye", box: "bg-info border-info-dark" },
  legBye: { label: "LB", name: "Leg bye", box: "bg-info border-info-dark" },
};

const NUMBER_BOX = "mb-3 h-[44px] w-[31%] rounded-card";
const NUMBER_TEXT = "text-[28px] leading-[34px] text-text-inverse";
const SMALL_BOX = "h-11 flex-1 rounded-card border-border-light bg-surface";
const SMALL_TEXT = "text-[10px] uppercase tracking-wide text-text-secondary";

type ControlPadProps = { state: MatchState; scorer: Scorer };

const ControlPad = ({ state, scorer }: ControlPadProps) => {
  const router = useRouter();
  const [extra, setExtra] = useState<ExtraKind | null>(null);
  const { wide, noBall } = state.match.rules;

  const extraRows: ExtraKind[][] = [
    [...(wide.enabled ? ["wide" as const] : []), ...(noBall.enabled ? ["noBall" as const] : [])],
    ["bye", "legBye"],
  ];

  const scoreRuns = (total: number) =>
    scorer.record(makeDelivery({ kind: "fair", runs: usualRuns(total, true) }));

  return (
    <View className="mx-4 mb-5 mt-4 flex-row gap-3">
      {/* EXTRAS, UNDO AND SWAP */}
      <View className="w-[30%] gap-2">
        {extraRows.map((row, index) =>
          row.length > 0 ? (
            <View key={index} className="flex-row gap-2">
              {row.map((kind) => (
                <PadButton
                  key={kind}
                  label={EXTRAS[kind].label}
                  name={EXTRAS[kind].name}
                  onPress={() => setExtra(kind)}
                  box={`h-11 flex-1 rounded-btn ${EXTRAS[kind].box}`}
                  text="tracking-wide text-text-inverse"
                />
              ))}
            </View>
          ) : null,
        )}
        <View className="flex-row gap-2">
          <PadButton
            label="Undo"
            name="Undo"
            onPress={scorer.undo}
            box={SMALL_BOX}
            text={SMALL_TEXT}
          />
          <PadButton
            label="Swap"
            name="Swap strike"
            onPress={() => scorer.record({ type: "strikeCorrected" })}
            box={SMALL_BOX}
            text={SMALL_TEXT}
          />
        </View>
      </View>

      {/* NUMPAD */}
      <View className="flex-1 flex-row flex-wrap justify-between pl-1">
        {[0, 1, 2, 3, 4, 5, 6].map((runs) => (
          <PadButton
            key={runs}
            label={String(runs)}
            name={runs === 1 ? "1 run" : `${runs} runs`}
            onPress={() => scoreRuns(runs)}
            box={`${NUMBER_BOX} ${
              runs === 4 || runs === 6
                ? "border-secondary-700 bg-secondary"
                : "border-primary-600 bg-primary-500"
            }`}
            text={NUMBER_TEXT}
          />
        ))}
        <PadButton
          label="W"
          name="Wicket"
          onPress={() => router.push("/wicket")}
          box={`${NUMBER_BOX} border-danger-dark bg-danger`}
          text={NUMBER_TEXT}
        />
        <PadButton
          label="Retire"
          name="Retire"
          onPress={() => router.push("/retire-batsman")}
          box={`${NUMBER_BOX} border-border-light bg-surface`}
          text="text-[11px] uppercase tracking-wide text-text-secondary"
        />
      </View>

      {extra ? (
        <ExtrasSheet
          kind={extra}
          penalty={extra === "wide" ? wide.penaltyRuns : noBall.penaltyRuns}
          onClose={() => setExtra(null)}
          onPick={(delivery) => {
            setExtra(null);
            scorer.record(delivery);
          }}
        />
      ) : null}
    </View>
  );
};

export default ControlPad;
