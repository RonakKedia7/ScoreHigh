import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import ErrorBanner from "@/components/ui/ErrorBanner";
import NumberRow from "@/components/ui/NumberRow";
import Screen from "@/components/ui/Screen";
import SwitchRow from "@/components/ui/SwitchRow";
import { MAX_OVERS, whyRulesInvalid } from "@scorehigh/engine";
import {
  STANDARD_RULES,
  toRules,
  useMatchSetup,
  usesStandardRules,
  type MatchSetupForm,
} from "@/stores/useMatchSetup";
import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type ExtraRulesProps = {
  name: string;
  value: MatchSetupForm["wide"];
  onChange: (value: MatchSetupForm["wide"]) => void;
  /** More settings that only matter while it is on. */
  children?: ReactNode;
};

/** A wide's or no-ball's rules. The details show only while it is on. */
const ExtraRules = ({ name, value, onChange, children }: ExtraRulesProps) => (
  <Section title={`${name}s`}>
    <View className="-mt-3">
      <SwitchRow
        label={`Count ${name.toLowerCase()}s`}
        value={value.enabled}
        // An unfinished number would be refused after it is out of sight.
        onChange={(enabled) =>
          onChange({ ...value, enabled, runs: value.runs.trim() || "1" })
        }
      />
      {value.enabled ? (
        <>
          <NumberRow
            label="Runs awarded"
            value={value.runs}
            onChange={(runs) => onChange({ ...value, runs })}
            placeholder="0"
            min={0}
            max={10}
          />
          <SwitchRow
            label="Bowl it again"
            hint="It doesn't count in the over"
            value={!value.countsAsBall}
            onChange={(again) => onChange({ ...value, countsAsBall: !again })}
          />
          {children}
        </>
      ) : null}
    </View>
  </Section>
);

export default function MatchRulesScreen() {
  const router = useRouter();
  const { form, update } = useMatchSetup();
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
      title="Match Rules"
      footer={
        <>
          <ErrorBanner message={error} />
          <Button label="Save Rules" onPress={handleDone} />
        </>
      }
    >
      <Text className="mb-6 text-sm text-muted">
        Rules are remembered for every match you start. A match in progress
        keeps its own.
      </Text>

      <Section title="Teams">
        <View className="-mt-3">
          <NumberRow
            label="Players a side"
            value={form.players}
            onChange={(players) => change({ players })}
            placeholder="11"
            min={2}
            max={15}
          />
          <NumberRow
            label="Most overs for one bowler"
            value={form.oversPerBowler}
            onChange={(oversPerBowler) => change({ oversPerBowler })}
            placeholder="No limit"
            min={1}
            max={MAX_OVERS}
            canBeEmpty
          />
          <SwitchRow
            label="Last man stands"
            hint="The last batter carries on alone"
            value={form.lastManStands}
            onChange={(lastManStands) => change({ lastManStands })}
          />
        </View>
      </Section>

      <ExtraRules
        name="No-ball"
        value={form.noBall}
        onChange={(noBall) => change({ noBall })}
      >
        <SwitchRow
          label="Free hit"
          hint="On the ball after a no-ball"
          value={form.freeHit}
          onChange={(freeHit) => change({ freeHit })}
        />
      </ExtraRules>
      <ExtraRules
        name="Wide"
        value={form.wide}
        onChange={(wide) => change({ wide })}
      />

      {usesStandardRules(form) ? null : (
        <Button
          label="Use Standard Rules"
          variant="quiet"
          onPress={() => change(STANDARD_RULES)}
        />
      )}
    </Screen>
  );
}
