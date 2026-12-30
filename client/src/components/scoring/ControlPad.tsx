import type { MatchState } from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { makeDelivery, usualRuns } from "@/utils/deliveries";
import { useRouter } from "expo-router";
import { useState } from "react";
import Key from "@/components/ui/Key";
import { View } from "react-native";
import ExtrasSheet, { type ExtraKind } from "./ExtrasSheet";

const EXTRAS = {
  wide: { label: "WD", name: "Wide" },
  noBall: { label: "NB", name: "No ball" },
  bye: { label: "B", name: "Bye" },
  legBye: { label: "LB", name: "Leg bye" },
};

const NUMBER_SIZE = "mb-3 h-[48px] w-[31%]";
const SMALL_SIZE = "h-[48px] flex-1";

type ControlPadProps = { state: MatchState; scorer: Scorer };

const ControlPad = ({ state, scorer }: ControlPadProps) => {
  const router = useRouter();
  const [extra, setExtra] = useState<ExtraKind | null>(null);
  const { wide, noBall } = state.match.rules;

  const extraRows: ExtraKind[][] = [
    [
      ...(wide.enabled ? ["wide" as const] : []),
      ...(noBall.enabled ? ["noBall" as const] : []),
    ],
    ["bye", "legBye"],
  ];

  const scoreRuns = (total: number) =>
    scorer.record(makeDelivery({ kind: "fair", runs: usualRuns(total, true) }));

  return (
    <View className="mx-4 mb-5 mt-4 flex-row gap-3">
      {/* EXTRAS, UNDO AND SWAP */}
      <View className="w-[30%] gap-3">
        {extraRows.map((row, index) =>
          row.length > 0 ? (
            <View key={index} className="flex-row gap-2">
              {row.map((kind) => (
                <Key
                  key={kind}
                  variant="extra"
                  label={EXTRAS[kind].label}
                  name={EXTRAS[kind].name}
                  onPress={() => setExtra(kind)}
                  className={SMALL_SIZE}
                />
              ))}
            </View>
          ) : null,
        )}
        <View className="flex-row gap-2">
          <Key
            variant="tool"
            label="Undo"
            name="Undo"
            onPress={scorer.undo}
            className={SMALL_SIZE}
          />
          <Key
            variant="tool"
            label="Swap"
            name="Swap strike"
            onPress={() => scorer.record({ type: "strikeCorrected" })}
            className={SMALL_SIZE}
          />
        </View>
      </View>

      {/* NUMPAD */}
      <View className="flex-1 flex-row flex-wrap justify-between pl-1">
        {[0, 1, 2, 3, 4, 5, 6].map((runs) => (
          <Key
            key={runs}
            variant={runs === 4 || runs === 6 ? "boundary" : "run"}
            label={String(runs)}
            name={runs === 1 ? "1 run" : `${runs} runs`}
            onPress={() => scoreRuns(runs)}
            className={NUMBER_SIZE}
          />
        ))}
        <Key
          variant="wicket"
          label="W"
          name="Wicket"
          onPress={() => router.push("/wicket")}
          className={NUMBER_SIZE}
        />
        <Key
          variant="tool"
          label="Retire"
          name="Retire"
          onPress={() => router.push("/retire-batsman")}
          className={NUMBER_SIZE}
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
