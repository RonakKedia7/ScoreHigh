import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Field from "@/components/ui/Field";
import Screen from "@/components/ui/Screen";
import {
  toMatchSetup,
  useMatchSetup,
  whySetupInvalid,
  type MatchSetupForm,
} from "@/stores/useMatchSetup";
import { useMatchStore } from "@/stores/useMatchStore";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function NewMatchScreen() {
  const router = useRouter();
  const { form, update, resetMatch } = useMatchSetup();
  const startMatch = useMatchStore((s) => s.startMatch);
  const [error, setError] = useState<string | null>(null);

  const change = (changes: Partial<MatchSetupForm>) => {
    setError(null);
    update(changes);
  };

  const handleStart = () => {
    const problem = whySetupInvalid(form);
    if (problem) return setError(problem);
    const started = startMatch(toMatchSetup(form));
    if (!started.ok) return setError(started.reason);
    resetMatch();
    router.replace("/scoring");
  };

  return (
    <Screen
      title="Create Match"
      footer={
        <>
          <ErrorBanner message={error} />
          <View className="flex-row gap-3">
            <Button
              label="Settings"
              variant="plain"
              className="flex-1"
              onPress={() => router.push("/advanced-settings")}
            />
            <Button
              label="Start Match"
              className="flex-1"
              onPress={handleStart}
            />
          </View>
        </>
      }
    >
      <Section title="Teams">
        <View className="gap-3">
          <Field
            value={form.teamA}
            onChangeText={(teamA) => change({ teamA })}
            placeholder="Team A"
            maxLength={30}
          />
          <Field
            value={form.teamB}
            onChangeText={(teamB) => change({ teamB })}
            placeholder="Team B"
            maxLength={30}
          />
        </View>
      </Section>

      <Section title="Toss Winner">
        <Choices
          columns={2}
          options={[
            { value: "teamA", label: form.teamA.trim() || "Team A" },
            { value: "teamB", label: form.teamB.trim() || "Team B" },
          ]}
          value={form.tossWonBy}
          onChange={(tossWonBy) => change({ tossWonBy })}
        />
      </Section>

      <Section title="Decision">
        <Choices
          columns={2}
          options={[
            { value: "bat", label: "Bat" },
            { value: "bowl", label: "Bowl" },
          ]}
          value={form.decision}
          onChange={(decision) => change({ decision })}
        />
      </Section>

      <Section title="Total Overs">
        <Field
          value={form.overs}
          onChangeText={(overs) => change({ overs })}
          placeholder="20"
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={2}
        />
      </Section>
    </Screen>
  );
}
