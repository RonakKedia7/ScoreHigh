import TossCoin from "@/components/setup/TossCoin";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import Choices from "@/components/ui/Choices";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Field from "@/components/ui/Field";
import ListRow from "@/components/ui/ListRow";
import Screen from "@/components/ui/Screen";
import Stepper from "@/components/ui/Stepper";
import Text from "@/components/ui/Text";
import { MAX_OVERS } from "@scorehigh/engine";
import {
  rulesText,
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

  /** Hides the winner until the coin lands. */
  const [flipping, setFlipping] = useState(false);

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

  const names = {
    teamA: form.teamA.trim() || "Team A",
    teamB: form.teamB.trim() || "Team B",
  };
  const other = form.tossWonBy === "teamA" ? "teamB" : "teamA";
  const battingFirst = form.decision === "bat" ? form.tossWonBy : other;

  return (
    <Screen
      title="New Match"
      footer={
        <>
          <ErrorBanner message={error} />
          <Button label="Start Match" onPress={handleStart} />
        </>
      }
    >
      <Section title="Teams">
        <View className="gap-3">
          <Field
            value={form.teamA}
            onChangeText={(teamA) => change({ teamA })}
            label="Team A"
            placeholder="Name"
            autoCapitalize="words"
            maxLength={30}
          />
          <Field
            value={form.teamB}
            onChangeText={(teamB) => change({ teamB })}
            label="Team B"
            placeholder="Name"
            autoCapitalize="words"
            maxLength={30}
          />
        </View>
      </Section>

      <Section title="Overs a Side">
        <View className="gap-3">
          <Choices
            columns={4}
            options={["5", "10", "20", "50"].map((overs) => ({
              value: overs,
              label: overs,
            }))}
            value={form.overs.trim()}
            onChange={(overs) => change({ overs })}
          />
          <View className="items-center">
            <Stepper
              label="Overs a side"
              value={form.overs}
              onChange={(overs) => change({ overs })}
              placeholder="Overs"
              min={1}
              max={MAX_OVERS}
            />
          </View>
        </View>
      </Section>

      <Section title="Toss">
        <TossCoin
          onFlip={(first) => {
            setFlipping(true);
            change({ tossWonBy: first ? "teamA" : "teamB" });
          }}
          onLand={() => setFlipping(false)}
        />
        <Text className="mb-2 mt-4 text-base text-ink">Won by</Text>
        <Choices
          // Long names get a line each, so they aren't cut short.
          columns={
            Math.max(names.teamA.length, names.teamB.length) > 14 ? 1 : 2
          }
          options={[
            { value: "teamA", label: names.teamA },
            { value: "teamB", label: names.teamB },
          ]}
          value={flipping ? null : form.tossWonBy}
          onChange={(tossWonBy) => {
            setFlipping(false);
            change({ tossWonBy });
          }}
        />
        <Text className="mb-2 mt-4 text-base text-ink">Chose to</Text>
        <Choices
          columns={2}
          options={[
            { value: "bat", label: "Bat" },
            { value: "bowl", label: "Bowl" },
          ]}
          value={form.decision}
          onChange={(decision) => change({ decision })}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="mt-4 text-base font-semibold text-leaf"
        >
          {flipping
            ? "The coin is in the air..."
            : `${names[battingFirst]} will bat first.`}
        </Text>
      </Section>

      <Section>
        <ListRow
          label="Match Rules"
          hint={rulesText(form)}
          onPress={() => router.navigate("/match-rules")}
        />
      </Section>
    </Screen>
  );
}
