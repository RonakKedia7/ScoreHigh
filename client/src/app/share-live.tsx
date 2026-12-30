import Button from "@/components/ui/Button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Screen from "@/components/ui/Screen";
import Section from "@/components/ui/Section";
import Text from "@/components/ui/Text";
import { liveLink } from "@/sharing/config";
import { useMatchStore } from "@/stores/useMatchStore";
import { useSharing } from "@/stores/useSharing";
import { confirm } from "@/utils/confirm";
import { liveStatusText } from "@/utils/liveStatusText";
import * as Clipboard from "expo-clipboard";
import { Redirect } from "expo-router";
import { useState } from "react";
import { Share, View } from "react-native";

/** Starts, sends and stops the live page of the open match. */
export default function ShareLiveScreen() {
  const match = useMatchStore((s) => s.current?.state.match);
  const { available, share, stop } = useSharing();
  const live = useSharing((s) => (match ? s.byMatch[match.id] : undefined));
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  if (!match || !available) return <Redirect href="/" />;

  if (!live) {
    return (
      <Screen
        title="Share Live"
        footer={
          <>
            <ErrorBanner message={error} />
            <Button
              label="Share Live"
              onPress={() => {
                setCopied(false);
                setError(share(match.id));
              }}
            />
          </>
        }
      >
        <Section title="Let People Follow">
          <Text className="text-base text-ink">
            You get a link to send. Anyone who has it sees the score, the
            players&apos; names and every ball, without the app.
          </Text>
          <Text className="mt-3 text-base text-muted">
            Balls you have already scored are included. Without internet you can
            go on scoring, and the page catches up later.
          </Text>
          <Text className="mt-3 text-base text-muted">
            The link keeps working after the match, until you stop sharing.
          </Text>
        </Section>
      </Screen>
    );
  }

  const link = liveLink(live.shareId);
  const { teamA, teamB } = match.teams;

  const send = async () => {
    try {
      await Share.share({
        message: `${teamA.name} vs ${teamB.name}, live score: ${link}`,
      });
    } catch (cause) {
      console.error("Couldn't open the share menu", cause);
      setError("Couldn't open the share menu. Copy the link instead.");
    }
  };

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(link);
      setCopied(true);
      setError(null);
    } catch (cause) {
      console.error("Couldn't copy the link", cause);
      setError("Couldn't copy the link.");
    }
  };

  return (
    <Screen
      title="Live Page"
      footer={error ? <ErrorBanner message={error} /> : undefined}
    >
      <Section title="Status">
        <Text accessibilityLiveRegion="polite" className="text-base text-ink">
          {liveStatusText(live.status)}
        </Text>
      </Section>
      <Section title="Link">
        <Text selectable className="text-sm text-muted">
          {link}
        </Text>
        <View className="mt-4 gap-3">
          <Button label="Send Link" onPress={send} />
          <Button
            label={copied ? "Link Copied" : "Copy Link"}
            variant="plain"
            onPress={copy}
          />
        </View>
      </Section>
      <Button
        label="Stop Sharing"
        variant="quiet"
        onPress={() =>
          confirm(
            "Stop sharing?",
            "The live page is removed for everyone, and this link won't work again. If you are offline, that happens once you are back online. The match stays on this phone.",
            "Stop sharing",
            () => setError(stop(match.id)),
          )
        }
      />
    </Screen>
  );
}
