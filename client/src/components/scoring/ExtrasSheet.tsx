import Button from "@/components/ui/Button";
import Choices from "@/components/ui/Choices";
import type { Delivery } from "@scorehigh/engine";
import { makeDelivery, usualRuns, type RunsFrom } from "@/utils/deliveries";
import { useState } from "react";
import Key from "@/components/ui/Key";
import Rack from "@/components/ui/Rack";
import Sheet from "@/components/ui/Sheet";
import { View } from "react-native";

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
    <Sheet
      title={TITLES[kind]}
      hint={
        isBye
          ? "How many runs?"
          : `Runs on top of the ${penalty} for the ${TITLES[kind].toLowerCase()}`
      }
      onClose={onClose}
    >
      {kind === "noBall" ? (
        <View className="mb-4">
          <Choices
            columns={3}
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

      <Rack className="flex-row flex-wrap">
        {options.map((runs) => (
          <Key
            key={runs}
            label={String(runs)}
            name={`${TITLES[kind]} ${runs}`}
            onPress={() => pick(runs)}
            className="h-16 min-w-[22%] flex-1"
          />
        ))}
      </Rack>

      <Button
        label="Cancel"
        variant="plain"
        className="mt-5"
        onPress={onClose}
      />
    </Sheet>
  );
};

export default ExtrasSheet;
