import Choices from "@/components/ui/Choices";
import ListRow from "@/components/ui/ListRow";
import LogoMark from "@/components/ui/LogoMark";
import Screen from "@/components/ui/Screen";
import Section from "@/components/ui/Section";
import SwitchRow from "@/components/ui/SwitchRow";
import Text from "@/components/ui/Text";
import { rulesText, useMatchSetup } from "@/stores/useMatchSetup";
import { usePreferences } from "@/stores/usePreferences";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { View } from "react-native";

export default function SettingsScreen() {
  const router = useRouter();
  const form = useMatchSetup((s) => s.form);
  const preferences = usePreferences();
  const version = Constants.expoConfig?.version;

  return (
    <Screen title="Settings">
      <Section title="Appearance">
        <Choices
          columns={3}
          options={[
            { value: "system", label: "System" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={preferences.appearance}
          onChange={preferences.setAppearance}
        />
        <Text className="mt-3 text-sm text-muted">
          System follows your phone&apos;s dark mode. Text size and reduced
          motion always follow your phone.
        </Text>
      </Section>

      <Section title="While Scoring">
        <View className="-mt-3">
          <SwitchRow
            label="Keep the screen on"
            hint="So the phone doesn't lock between balls"
            value={preferences.keepAwake}
            onChange={preferences.setKeepAwake}
          />
          <SwitchRow
            label="Vibrate when pressed"
            hint="Scoring keys, plates and switches"
            value={preferences.vibration}
            onChange={preferences.setVibration}
          />
        </View>
      </Section>

      <Section title="New Matches">
        <ListRow
          label="Match Rules"
          hint={rulesText(form)}
          onPress={() => router.navigate("/match-rules")}
        />
      </Section>

      <Section title="About">
        <View className="flex-row items-center gap-4">
          <View className="size-16 items-center justify-center rounded-card bg-pavilion">
            <LogoMark size={52} />
          </View>
          <View className="flex-1">
            <Text heading className="text-lg text-ink">
              ScoreHigh
            </Text>
            {version ? (
              <Text className="text-sm text-muted">Version {version}</Text>
            ) : null}
          </View>
        </View>
        <Text className="mt-3 text-sm text-muted">
          Matches are saved on this phone, and scoring works without a
          connection.
        </Text>
      </Section>
    </Screen>
  );
}
