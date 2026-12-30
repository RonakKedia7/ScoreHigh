import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Field from "@/components/ui/Field";
import Screen from "@/components/ui/Screen";
import SwitchRow from "@/components/ui/SwitchRow";
import { whyRulesInvalid } from "@/domain";
import {
  toRules,
  useMatchSetup,
  type MatchSetupForm,
} from "@/stores/useMatchSetup";
import { usePreferences } from "@/stores/usePreferences";
import { useRouter } from "expo-router";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type ExtraCardProps = {
  title: string;
  value: MatchSetupForm["wide"];
  onChange: (value: MatchSetupForm["wide"]) => void;
};

const ExtraCard = ({ title, value, onChange }: ExtraCardProps) => (
  <Section title={title}>
    <SwitchRow
      label="Enable"
      value={value.enabled}
      onChange={(enabled) => onChange({ ...value, enabled })}
    />
    <SwitchRow
      label="Re-ball"
      hint="Bowled again, so it doesn't count in the over"
      value={!value.countsAsBall}
      onChange={(reBall) => onChange({ ...value, countsAsBall: !reBall })}
    />
    <Text className="mb-2 mt-2 text-base font-normal text-ink">Runs</Text>
    <Field
      accessibilityLabel={`${title} runs`}
      value={value.runs}
      onChangeText={(runs) => onChange({ ...value, runs })}
      placeholder="1"
      keyboardType="number-pad"
      maxLength={2}
    />
  </Section>
);

export default function AdvancedSettingsScreen() {
  const router = useRouter();
  const { form, update } = useMatchSetup();
  const { vibration, setVibration } = usePreferences();
  const [error, setError] = useState<string | null>(null);

  const change = (changes: Partial<MatchSetupForm>) => {
    setError(null);
    update(changes);
  };

  const handleDone = () => {
    // Overs may not be entered yet. If so, check everything else.
    const rules = toRules(form);
    const problem = whyRulesInvalid(
      form.overs.trim() ? rules : { ...rules, oversPerInnings: 1 },
    );
    if (problem) return setError(problem);
    if (router.canGoBack()) router.back();
    else router.replace("/new-match");
  };

  return (
    <Screen
      title="Settings"
      footer={
        <>
          <ErrorBanner message={error} />
          <Button label="Save Settings" onPress={handleDone} />
        </>
      }
    >
      <Section title="Players Per Team">
        <Field
          accessibilityLabel="Players per team"
          value={form.players}
          onChangeText={(players) => change({ players })}
          placeholder="11"
          keyboardType="number-pad"
          maxLength={2}
        />
      </Section>

      <Section title="Match Rules">
        <View className="gap-2">
          <SwitchRow
            label="Free hit"
            hint="The ball after a no-ball"
            value={form.freeHit}
            onChange={(freeHit) => change({ freeHit })}
          />
          <SwitchRow
            label="Last man stands"
            hint="The last batter carries on alone"
            value={form.lastManStands}
            onChange={(lastManStands) => change({ lastManStands })}
          />
        </View>
        <Text className="mb-2 mt-4 text-base font-normal text-ink">
          Maximum overs per bowler
        </Text>
        <Field
          accessibilityLabel="Maximum overs per bowler"
          value={form.oversPerBowler}
          onChangeText={(oversPerBowler) => change({ oversPerBowler })}
          placeholder="No limit"
          keyboardType="number-pad"
          maxLength={2}
        />
      </Section>

      <ExtraCard
        title="No Ball"
        value={form.noBall}
        onChange={(noBall) => change({ noBall })}
      />
      <ExtraCard
        title="Wide Ball"
        value={form.wide}
        onChange={(wide) => change({ wide })}
      />

      <Section title="This Phone">
        <SwitchRow
          label="Vibrate on scoring keys"
          hint="Saved for every match"
          value={vibration}
          onChange={setVibration}
        />
      </Section>
    </Screen>
  );
}
