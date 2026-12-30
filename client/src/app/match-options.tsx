import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import ErrorBanner from "@/components/ui/ErrorBanner";
import Field from "@/components/ui/Field";
import Screen from "@/components/ui/Screen";
import {
  canDeclare,
  canReduceOvers,
  currentInnings,
  nextStep,
  type MatchEvent,
  type TeamId,
} from "@/domain";
import { batterName } from "@/hooks/useOpenInnings";
import { useScorer } from "@/hooks/useScorer";
import { useMatchStore } from "@/stores/useMatchStore";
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
  const [overs, setOvers] = useState("");
  const [note, setNote] = useState("");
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
      {betweenBalls && innings ? (
        <Section title="This Ball">
          <View className="gap-3">
            <Button
              label="Detailed Ball"
              variant="plain"
              onPress={() => router.push("/detailed-ball")}
            />
            <Text className="text-xs text-muted">
              Overthrows, short runs, an all-run 4, or a ball to be bowled
              again.
            </Text>
            <Button
              label="Change Bowler Mid-over"
              variant="plain"
              onPress={() => router.push("/replace-bowler")}
            />
            {innings.nonStrikerId ? (
              <Button
                label="Non-striker Run Out by Bowler"
                variant="plain"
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
          <View className="gap-3">
            {TEAMS.map((to) => (
              <Button
                key={to}
                label={`To ${teams[to].name}`}
                variant="plain"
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
          <View className="gap-3">
            <Field
              accessibilityLabel="New number of overs"
              value={overs}
              onChangeText={setOvers}
              placeholder="New number of overs"
              keyboardType="number-pad"
              maxLength={2}
            />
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

      {canDeclare(state) && innings ? (
        <Section title="Declaration">
          <Button
            label="Declare Innings"
            variant="plain"
            onPress={() =>
              confirm(
                "Declare?",
                `${teams[innings.battingTeam].name} stop batting at ${innings.runs}/${innings.wickets}.`,
                "Declare",
                () =>
                  recordAndLeave({ type: "inningsClosed", reason: "declared" }),
              )
            }
          />
        </Section>
      ) : null}

      {step !== "finished" ? (
        <Section title="End Match Early">
          <View className="gap-3">
            <Field
              value={note}
              onChangeText={setNote}
              placeholder="Reason, such as rain"
              maxLength={80}
            />
            <Button
              label="No Result"
              variant="plain"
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
              <Button
                key={by}
                label={`${teams[by].name} Give Up`}
                variant="plain"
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
              <Button
                key={to}
                label={`Award to ${teams[to].name}`}
                variant="plain"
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
          </View>
        </Section>
      ) : null}
    </Screen>
  );
}
