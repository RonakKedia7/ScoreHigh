import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import PlayerField from "@/components/ui/PlayerField";
import {
  canSendBatter,
  whyCannotBat,
  type Innings,
  type MatchState,
} from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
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
    <View className="px-4 pt-4">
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
            variant="plain"
            className="flex-1"
            onPress={confirmTimedOut}
          />
        ) : null}
        <Button
          label="No Batter Left"
          variant="plain"
          className="flex-1"
          onPress={confirmNobody}
        />
      </View>
    </View>
  );
};

export default NextBatter;
