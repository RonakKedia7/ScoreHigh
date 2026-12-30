import BowlerPicker from "@/components/scoring/BowlerPicker";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Screen from "@/components/ui/Screen";
import { useOpenInnings } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import Text from "@/components/ui/Text";

export default function ReplaceBowlerScreen() {
  const router = useRouter();
  const open = useOpenInnings();
  const scorer = useScorer();
  const [reason, setReason] = useState<"injured" | "suspended">("injured");
  if (!open) return <Redirect href="/" />;

  return (
    <Screen title="Change Bowler">
      <Section title="Why">
        <Choices
          columns={2}
          options={[
            { value: "injured", label: "Injured" },
            { value: "suspended", label: "Suspended" },
          ]}
          value={reason}
          onChange={setReason}
        />
        <Text className="mt-3 text-sm text-muted">
          The new bowler finishes this over. If you picked the wrong bowler,
          undo instead.
        </Text>
      </Section>
      <ErrorBanner message={scorer.error} />
      <BowlerPicker
        title="New Bowler"
        state={open.state}
        innings={open.innings}
        overIndex={open.innings.overs.length - 1}
        addLabel="Add & Bowl"
        onPick={(bowler) => {
          if (scorer.record({ type: "bowlerReplaced", bowler, reason })) {
            router.dismissTo("/scoring");
          }
        }}
      />
    </Screen>
  );
}
