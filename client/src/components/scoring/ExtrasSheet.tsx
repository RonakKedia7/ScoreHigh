import Choices from "@/components/ui/Choices";
import type { Delivery } from "@/domain";
import { makeDelivery, usualRuns, type RunsFrom } from "@/utils/deliveries";
import { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";

export type ExtraKind = "wide" | "noBall" | "bye" | "legBye";

const TITLES: Record<ExtraKind, string> = {
  wide: "Wide",
  noBall: "No Ball",
  bye: "Bye",
  legBye: "Leg Bye",
};

type ExtrasSheetProps = {
  kind: ExtraKind;
  /** Runs the match awards for a wide or no-ball. */
  penalty: number;
  onPick: (delivery: Delivery) => void;
  onClose: () => void;
};

const ExtrasSheet = ({ kind, penalty, onPick, onClose }: ExtrasSheetProps) => {
  const [noBallRuns, setNoBallRuns] = useState<RunsFrom>("bat");
  const isBye = kind === "bye" || kind === "legBye";
  const options = isBye ? [1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];

  const pick = (total: number) => {
    if (kind === "wide") {
      return onPick(makeDelivery({ kind, runs: usualRuns(total, false) }));
    }
    const runsFrom = isBye ? kind : noBallRuns;
    onPick(
      makeDelivery({
        kind: isBye ? "fair" : "noBall",
        runsFrom,
        runs: usualRuns(total, runsFrom === "bat"),
      }),
    );
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close"
        className="flex-1 items-center justify-center bg-background/70 px-6"
        onPress={onClose}
      >
        <Pressable
          accessible={false}
          accessibilityViewIsModal
          onPress={() => {}}
          className="w-full max-w-[360px] rounded-3xl border border-border-light bg-surface p-6 shadow-card-lg"
        >
          <View className="mb-5 items-center">
            <Text className="text-2xl font-extrabold tracking-tight text-text-primary">
              {TITLES[kind]}
            </Text>
            <Text className="mt-1 text-center text-sm text-text-secondary">
              {isBye
                ? "How many runs?"
                : `Runs on top of the ${penalty} for the ${TITLES[kind].toLowerCase()}`}
            </Text>
          </View>

          {kind === "noBall" ? (
            <View className="mb-5 items-center">
              <Choices
                options={[
                  { value: "bat", label: "Bat" },
                  { value: "bye", label: "Byes" },
                  { value: "legBye", label: "Leg byes" },
                ]}
                value={noBallRuns}
                onChange={setNoBallRuns}
              />
            </View>
          ) : null}

          <View className="flex-row flex-wrap justify-center gap-3">
            {options.map((runs) => (
              <Pressable
                key={runs}
                accessibilityRole="button"
                accessibilityLabel={`${TITLES[kind]} ${runs}`}
                onPress={() => pick(runs)}
                className="size-16 items-center justify-center rounded-2xl bg-primary shadow-card"
                style={({ pressed }) => ({
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                })}
              >
                <Text className="text-xl font-black text-text-inverse">
                  {runs}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="mt-6 items-center rounded-2xl border border-border-light bg-surfaceSecondary py-4"
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
          >
            <Text className="text-base font-bold text-text-primary">
              Cancel
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default ExtrasSheet;
