import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import PlayerField from "@/components/ui/PlayerField";
import {
  batterStatusText,
  canSendBatter,
  whyCannotBat,
  type Innings,
  type MatchState,
} from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { useMatchStore } from "@/stores/useMatchStore";
import { confirm } from "@/utils/confirm";
import { NO_CHOICE, resolvePlayer } from "@/utils/players";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type NextBatterProps = { state: MatchState; innings: Innings; scorer: Scorer };

const NextBatter = ({ state, innings, scorer }: NextBatterProps) => {
  const [choice, setChoice] = useState(NO_CHOICE);
  const { battingTeam, round, batters } = innings;
  const { playersPerSide, lastManStands } = state.match.rules;
  const team = state.players[battingTeam];
  const available = team.filter(
    (player) => !whyCannotBat(state, battingTeam, round, innings, player),
  );
  const someoneLeft = canSendBatter(state, innings);
  const stillIn = innings.strikerId !== null || innings.nonStrikerId !== null;

  // After a wicket, show who is out. Someone who retired hurt isn't.
  const lastEvent = useMatchStore((s) => s.current?.events.at(-1)?.event);
  const retiredHurt =
    lastEvent?.type === "batterRetired" && lastEvent.reason === "hurt";
  const lastOutId = innings.fallOfWickets.at(-1)?.batter.id;
  const lastOut = retiredHurt
    ? undefined
    : batters.find(({ player }) => player.id === lastOutId);

  const noteFor = ({ id }: { id: string }) => {
    const status = batters.find(({ player }) => player.id === id)?.status;
    if (status === "retiredHurt") return "retired hurt";
    return status === "retiredOut" ? "retired out" : null;
  };

  const confirmTimedOut = () => {
    if (!choice.name.trim()) {
      return scorer.setError("Choose the batter who was timed out.");
    }
    confirm(
      "Timed out?",
      `${choice.name.trim()} is out without facing a ball.`,
      "Timed out",
      () =>
        scorer.record({
          type: "dismissedBetweenBalls",
          how: "timedOut",
          batter: resolvePlayer(team, choice),
        }),
    );
  };

  const confirmNobody = () =>
    confirm(
      "No batter available?",
      lastManStands && stillIn
        ? "The batter still in will carry on alone."
        : "The innings will end.",
      "Confirm",
      () =>
        scorer.record({ type: "inningsClosed", reason: "noBatterAvailable" }),
    );

  return (
    <View>
      {lastOut ? (
        <View
          accessible
          className="mb-6 flex-row items-center justify-between gap-3"
        >
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink">
              {lastOut.player.name}
            </Text>
            <Text className="text-sm text-danger">
              {batterStatusText(lastOut)}
            </Text>
          </View>
          <Text className="text-lg font-semibold text-ink">
            {lastOut.runs}{" "}
            <Text className="text-base font-normal text-muted">
              ({lastOut.balls})
            </Text>
          </Text>
        </View>
      ) : null}
      {someoneLeft ? (
        <>
          <Section title="Next Batter">
            <PlayerField
              players={available}
              canAddNew={team.length < playersPerSide}
              value={choice}
              onChange={setChoice}
              placeholder="New batter name"
              noteFor={noteFor}
            />
            {available.some((player) => noteFor(player) === "retired out") ? (
              <Text className="mt-3 text-xs text-muted">
                A batter who retired out can return only if the other captain
                agrees.
              </Text>
            ) : null}
          </Section>
          <Button
            label="Send In"
            onPress={() =>
              scorer.record({
                type: "batterIn",
                batter: resolvePlayer(team, choice),
              })
            }
          />
        </>
      ) : null}
      <View className="mt-3 flex-row gap-3">
        {someoneLeft ? (
          <Button
            label="Timed Out"
            variant="quiet"
            className="flex-1"
            onPress={confirmTimedOut}
          />
        ) : null}
        <Button
          label="No Batter Left"
          variant="quiet"
          className="flex-1"
          onPress={confirmNobody}
        />
      </View>
    </View>
  );
};

export default NextBatter;
