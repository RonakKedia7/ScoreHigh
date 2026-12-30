import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Screen from "@/components/ui/Screen";
import SwitchRow from "@/components/ui/SwitchRow";
import { useOpenInnings } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { makeDelivery, type BallKind, type RunsFrom } from "@/utils/deliveries";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

const numbers = (count: number) =>
  Array.from({ length: count }, (_, value) => ({
    value,
    label: String(value),
  }));

/** For balls the quick buttons can't describe, such as overthrows. */
export default function DetailedBallScreen() {
  const router = useRouter();
  const open = useOpenInnings();
  const scorer = useScorer();
  const [kind, setKind] = useState<BallKind>("fair");
  const [runsFrom, setRunsFrom] = useState<RunsFrom>("bat");
  const [ran, setRan] = useState(0);
  const [short, setShort] = useState(0);
  const [boundary, setBoundary] = useState<0 | 4 | 6>(0);
  const [mustRebowl, setMustRebowl] = useState(false);
  if (!open) return <Redirect href="/" />;

  const canBeSix = kind !== "wide" && runsFrom === "bat" && ran === 0;
  const runs = {
    ran,
    short: Math.min(short, ran),
    boundary: boundary === 6 && !canBeSix ? (0 as const) : boundary,
  };
  const total = runs.ran - runs.short + runs.boundary;

  const handleRecord = () => {
    const delivery = makeDelivery({ kind, runsFrom, runs, mustRebowl });
    if (scorer.record(delivery)) router.dismissTo("/scoring");
  };

  return (
    <Screen
      title="Detailed Ball"
      footer={
        <>
          <ErrorBanner message={scorer.error} />
          <Button
            label={`Record ${total} ${total === 1 ? "run" : "runs"}${
              kind === "fair" ? "" : " plus the extra"
            }`}
            onPress={handleRecord}
          />
        </>
      }
    >
      <Section title="Ball">
        <Choices
          columns={3}
          options={[
            { value: "fair", label: "Normal" },
            { value: "wide", label: "Wide" },
            { value: "noBall", label: "No ball" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </Section>
      {kind !== "wide" ? (
        <Section title="Runs From">
          <Choices
            columns={3}
            options={[
              { value: "bat", label: "Bat" },
              { value: "bye", label: "Byes" },
              { value: "legBye", label: "Leg byes" },
            ]}
            value={runsFrom}
            onChange={setRunsFrom}
          />
        </Section>
      ) : null}
      <Section title="Runs The Batters Ran">
        <Choices
          columns={4}
          options={numbers(7)}
          value={ran}
          onChange={setRan}
        />
        {ran > 0 ? (
          <View className="mt-4">
            <Text className="mb-3 text-sm text-muted">
              How many were called short?
            </Text>
            <Choices
              columns={4}
              options={numbers(ran + 1)}
              value={runs.short}
              onChange={setShort}
            />
          </View>
        ) : null}
      </Section>
      <Section title="Boundary">
        <Choices
          columns={canBeSix ? 3 : 2}
          options={[
            { value: 0, label: "None" },
            { value: 4, label: ran > 0 ? "Overthrow 4" : "4" },
            ...(canBeSix ? [{ value: 6 as const, label: "6" }] : []),
          ]}
          value={runs.boundary}
          onChange={setBoundary}
        />
      </Section>
      {kind === "fair" ? (
        <Section>
          <SwitchRow
            label="Must be bowled again"
            hint="The umpire ruled that this ball doesn't count in the over"
            value={mustRebowl}
            onChange={setMustRebowl}
          />
        </Section>
      ) : null}
    </Screen>
  );
}
