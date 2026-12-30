import Key, { ToolKey } from "@/components/ui/Key";
import type { MatchState } from "@scorehigh/engine";
import type { Scorer } from "@/hooks/useScorer";
import { makeDelivery, usualRuns } from "@/utils/deliveries";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import ExtrasSheet, { type ExtraKind } from "./ExtrasSheet";

const EXTRAS: Record<ExtraKind, { label: string; name: string }> = {
  wide: { label: "Wide", name: "Wide" },
  noBall: { label: "No ball", name: "No ball" },
  bye: { label: "Bye", name: "Bye" },
  legBye: { label: "Leg bye", name: "Leg bye" },
};

// Keys share the space left on the screen, but never get too small to hit.
const MIN_HEIGHT = 4 * 48 + 3 * 8 + 23;
const MAX_HEIGHT = 2 * 92 + 68 + 56 + 3 * 8 + 23;

const Row = ({ max, children }: { max: string; children: ReactNode }) => (
  <View className={`min-h-[48px] flex-1 flex-row gap-2 ${max}`}>
    {children}
  </View>
);

type ControlPadProps = { state: MatchState; scorer: Scorer };

const ControlPad = ({ state, scorer }: ControlPadProps) => {
  const router = useRouter();
  const [extra, setExtra] = useState<ExtraKind | null>(null);
  const { wide, noBall } = state.match.rules;

  const extras: ExtraKind[] = [
    ...(wide.enabled ? ["wide" as const] : []),
    ...(noBall.enabled ? ["noBall" as const] : []),
    "bye",
    "legBye",
  ];

  const runKey = (runs: number) => (
    <Key
      key={runs}
      variant={runs === 4 || runs === 6 ? "boundary" : "run"}
      label={String(runs)}
      name={runs === 1 ? "1 run" : `${runs} runs`}
      onPress={() =>
        scorer.record(
          makeDelivery({ kind: "fair", runs: usualRuns(runs, true) }),
        )
      }
      className="flex-1"
    />
  );

  return (
    <View
      className="justify-end"
      style={{ flexGrow: 1, flexShrink: 0, minHeight: MIN_HEIGHT }}
    >
      <View
        className="gap-2 border-t-[3px] border-t-ruleDark bg-tray px-4 pb-2 pt-3"
        style={{ flex: 1, maxHeight: MAX_HEIGHT }}
      >
        <Row max="max-h-[92px]">{[0, 1, 2, 3].map(runKey)}</Row>
        <Row max="max-h-[92px]">
          {[4, 6, 5].map(runKey)}
          <Key
            variant="wicket"
            label="Wicket"
            name="Wicket"
            onPress={() => router.navigate("/wicket")}
            className="flex-1"
          />
        </Row>
        <Row max="max-h-[68px]">
          {extras.map((kind) => (
            <Key
              key={kind}
              variant="extra"
              {...EXTRAS[kind]}
              onPress={() => setExtra(kind)}
              className="flex-1"
            />
          ))}
        </Row>
        <Row max="max-h-[56px]">
          <ToolKey
            icon="arrow-undo-outline"
            label="Undo"
            name="Undo"
            onPress={scorer.undo}
            className="flex-1"
          />
          <ToolKey
            icon="swap-horizontal"
            label="Swap"
            name="Swap strike"
            onPress={() => scorer.record({ type: "strikeCorrected" })}
            className="flex-1"
          />
          <ToolKey
            icon="walk-outline"
            label="Retire"
            name="Retire"
            onPress={() => router.navigate("/retire-batsman")}
            className="flex-1"
          />
          <ToolKey
            icon="create-outline"
            label="Other"
            name="Detailed Ball"
            onPress={() => router.navigate("/detailed-ball")}
            className="flex-1"
          />
        </Row>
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
