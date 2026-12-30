import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Screen from "@/components/ui/Screen";
import type { OutBatter } from "@scorehigh/engine";
import { batterName, useOpenInnings } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import Text from "@/components/ui/Text";

export default function RetireBatterScreen() {
  const router = useRouter();
  const open = useOpenInnings();
  const scorer = useScorer();
  const [batter, setBatter] = useState<OutBatter | null>(null);
  const [reason, setReason] = useState<"hurt" | "out">("hurt");
  if (!open) return <Redirect href="/" />;

  const { strikerId, nonStrikerId } = open.innings;
  const atCrease = [
    { value: "striker" as const, id: strikerId },
    { value: "nonStriker" as const, id: nonStrikerId },
  ].filter(({ id }) => id !== null);
  const chosen = batter ?? atCrease[0]?.value ?? "striker";

  const handleRetire = () => {
    if (scorer.record({ type: "batterRetired", batter: chosen, reason })) {
      router.back();
    }
  };

  return (
    <Screen
      title="Retire"
      footer={
        <>
          <ErrorBanner message={scorer.error} />
          <Button label="Retire Batter" onPress={handleRetire} />
        </>
      }
    >
      <Section title="Who Is Retiring">
        <Choices
          options={atCrease.map(({ value, id }) => ({
            value,
            label: batterName(open.innings, id),
          }))}
          value={chosen}
          onChange={setBatter}
        />
      </Section>
      <Section title="Reason">
        <Choices
          columns={2}
          options={[
            { value: "hurt", label: "Hurt or ill" },
            { value: "out", label: "Other" },
          ]}
          value={reason}
          onChange={setReason}
        />
        <Text className="mt-3 text-sm text-muted">
          {reason === "hurt"
            ? "Not out. They can bat again later."
            : "Retired out. This counts as a wicket."}
        </Text>
      </Section>
    </Screen>
  );
}
