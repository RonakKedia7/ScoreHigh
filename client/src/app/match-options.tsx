import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Field from "@/components/ui/Field";
import ListRow from "@/components/ui/ListRow";
import Screen from "@/components/ui/Screen";
import {
  canDeclare,
  canReduceOvers,
  currentInnings,
  nextStep,
  otherTeam,
  type MatchEvent,
  type TeamId,
} from "@scorehigh/engine";
import { batterName } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { useMatchStore } from "@/stores/useMatchStore";
import { useSharing } from "@/stores/useSharing";
import { liveStatusText } from "@/utils/liveStatusText";
import { confirm } from "@/utils/confirm";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

const TEAMS: TeamId[] = ["teamA", "teamB"];

/** Everything a scorer needs now and then, but not on every ball. */
export default function MatchOptionsScreen() {
  const router = useRouter();
  const state = useMatchStore((s) => s.current?.state);
  const scorer = useScorer();
  const canShare = useSharing((s) => s.available);
  const live = useSharing((s) => (state ? s.byMatch[state.match.id] : undefined));
  const [overs, setOvers] = useState("");
  const [note, setNote] = useState("");
  const [ending, setEnding] = useState(false);
  if (!state) return <Redirect href="/" />;

  const { teams } = state.match;
  const step = nextStep(state).type;
  const innings = currentInnings(state);
  const betweenBalls = step === "ball";

  const recordAndLeave = (event: MatchEvent) => {
    if (scorer.record(event)) router.dismissTo("/scoring");
  };

  return (
    <Screen
      title="More Options"
      footer={scorer.error ? <ErrorBanner message={scorer.error} /> : undefined}
    >
      {canShare ? (
        <Section title="Live Score">
          <View className="-mt-3">
            <ListRow
              label={live ? "Live Page" : "Share Live"}
              hint={
                live
                  ? liveStatusText(live.status)
                  : "Anyone with the link can follow the match"
              }
              onPress={() => router.navigate("/share-live")}
            />
          </View>
        </Section>
      ) : null}

      {betweenBalls && innings ? (
        <Section title="Bowler">
          <View className="-mt-3">
            <ListRow
              label="Change Bowler Mid-over"
              hint="For an injury or a suspension"
              onPress={() => router.navigate("/replace-bowler")}
            />
            {innings.nonStrikerId ? (
              <ListRow
                label="Non-striker Run Out by Bowler"
                hint="Before the ball is bowled"
                onPress={() =>
                  confirm(
                    "Run out before the ball?",
                    `${batterName(innings, innings.nonStrikerId)} left the crease early and is out. No ball is counted.`,
                    "Run out",
                    () =>
                      recordAndLeave({
                        type: "dismissedBetweenBalls",
                        how: "runOutNonStriker",
                      }),
                  )
                }
              />
            ) : null}
          </View>
        </Section>
      ) : null}

      {!state.endedEarly ? (
        <Section title="5 Penalty Runs">
          <View className="-mt-3">
            {TEAMS.map((to) => (
              <ListRow
                key={to}
                label={`To ${teams[to].name}`}
                onPress={() =>
                  confirm(
                    "Award 5 penalty runs?",
                    `${teams[to].name} get 5 runs.`,
                    "Award",
                    () => recordAndLeave({ type: "penaltyAwarded", to }),
                  )
                }
              />
            ))}
          </View>
        </Section>
      ) : null}

      {canReduceOvers(state) ? (
        <Section title="Fewer Overs">
          <Text className="mb-3 text-sm text-muted">
            Rain or a late start. Both teams get the new number, down from{" "}
            {state.oversPerInnings}.
          </Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field
                accessibilityLabel="New number of overs"
                value={overs}
                onChangeText={setOvers}
                placeholder="New number of overs"
                keyboardType="number-pad"
                maxLength={2}
              />
            </View>
            <Button
              label="Reduce Overs"
              variant="plain"
              onPress={() =>
                recordAndLeave({
                  type: "oversReduced",
                  overs: /^\d+$/.test(overs) ? Number(overs) : NaN,
                })
              }
            />
          </View>
        </Section>
      ) : null}

      {step !== "finished" ? (
        <Section title="End of Play">
          <View className="-mt-3">
            {canDeclare(state) && innings ? (
              <ListRow
                label="Declare Innings"
                hint={`${teams[innings.battingTeam].name} stop batting`}
                onPress={() =>
                  confirm(
                    "Declare?",
                    `${teams[innings.battingTeam].name} stop batting at ${innings.runs}/${innings.wickets}.`,
                    "Declare",
                    () =>
                      recordAndLeave({
                        type: "inningsClosed",
                        reason: "declared",
                      }),
                  )
                }
              />
            ) : null}
            {!ending ? (
              <ListRow
                danger
                label="End Match Early"
                hint="Rain, a side giving up, or an award"
                onPress={() => setEnding(true)}
              />
            ) : null}
          </View>
        </Section>
      ) : null}

      {ending && step !== "finished" ? (
        <Section title="End Match Early">
          <Field
            value={note}
            onChangeText={setNote}
            placeholder="Reason, such as rain"
            maxLength={80}
          />
          <ListRow
            danger
            label="No Result"
            hint="Play can't go on"
            onPress={() =>
              confirm(
                "End with no result?",
                "Use this when play can't go on.",
                "End match",
                () =>
                  recordAndLeave({
                    type: "matchEndedEarly",
                    how: "noResult",
                    note: note.trim(),
                  }),
              )
            }
          />
          {TEAMS.map((by) => (
            <ListRow
              key={by}
              danger
              label={`${teams[by].name} Give Up`}
              hint={`${teams[otherTeam(by)].name} win`}
              onPress={() =>
                confirm(
                  "Concede the match?",
                  `${teams[by].name} lose, whatever the score.`,
                  "Concede",
                  () =>
                    recordAndLeave({
                      type: "matchEndedEarly",
                      how: "conceded",
                      by,
                    }),
                )
              }
            />
          ))}
          {TEAMS.map((to) => (
            <ListRow
              key={to}
              danger
              label={`Award to ${teams[to].name}`}
              hint="The umpires' decision"
              onPress={() =>
                confirm(
                  "Award the match?",
                  `The umpires award it to ${teams[to].name}, whatever the score.`,
                  "Award",
                  () =>
                    recordAndLeave({
                      type: "matchEndedEarly",
                      how: "awarded",
                      to,
                    }),
                )
              }
            />
          ))}
        </Section>
      ) : null}
    </Screen>
  );
}
