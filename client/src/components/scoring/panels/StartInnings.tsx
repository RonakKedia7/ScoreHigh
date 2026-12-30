import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import PlayerField from "@/components/ui/PlayerField";
import {
  whyCannotBat,
  whyCannotBowl,
  type MatchState,
  type NextStep,
} from "@/domain";
import type { Scorer } from "@/hooks/useScorer";
import { NO_CHOICE, resolvePlayer } from "@/utils/players";
import { useState } from "react";
import Text from "@/components/ui/Text";
import { View } from "react-native";

type StartInningsProps = {
  state: MatchState;
  step: Extract<NextStep, { type: "startInnings" }>;
  scorer: Scorer;
};

const StartInnings = ({ state, step, scorer }: StartInningsProps) => {
  const { battingTeam, round } = step;
  const bowlingTeam = battingTeam === "teamA" ? "teamB" : "teamA";
  const { teams, rules } = state.match;
  const [striker, setStriker] = useState(NO_CHOICE);
  const [nonStriker, setNonStriker] = useState(NO_CHOICE);
  const [bowler, setBowler] = useState(NO_CHOICE);

  const batting = state.players[battingTeam];
  const bowling = state.players[bowlingTeam];
  const batters = batting.filter(
    (player) => !whyCannotBat(state, battingTeam, round, null, player),
  );
  const bowlers = bowling.filter(
    (player) => !whyCannotBowl(state, bowlingTeam, round, null, 0, player),
  );

  const first = state.innings.find((innings) => innings.round === round);
  const heading =
    round > 0 ? "Super Over" : first ? "Innings Break" : "Openers";

  const handleStart = () => {
    const first = resolvePlayer(batting, striker);
    // Looking in the team with the striker added catches the same name twice.
    const second = resolvePlayer([...batting, first], nonStriker);
    scorer.record({
      type: "inningsStarted",
      striker: first,
      nonStriker: second,
      bowler: resolvePlayer(bowling, bowler),
    });
  };

  return (
    <View className="px-4 pt-4">
      <View className="mb-4">
        <Text serif className="text-xl text-ink">
          {heading}
        </Text>
        <Text className="mt-1 text-base text-muted">
          {first
            ? `${teams[battingTeam].name} need ${first.runs + 1} to win from ${
                round > 0 ? 1 : state.oversPerInnings
              } ${round > 0 || state.oversPerInnings === 1 ? "over" : "overs"}`
            : `${teams[battingTeam].name} to bat`}
        </Text>
      </View>
      <Section title="Striker">
        <PlayerField
          players={batters.filter(({ id }) => id !== nonStriker.id)}
          canAddNew={batting.length < rules.playersPerSide}
          value={striker}
          onChange={setStriker}
          placeholder="Striker name"
        />
      </Section>
      <Section title="Non-striker">
        <PlayerField
          players={batters.filter(({ id }) => id !== striker.id)}
          canAddNew={batting.length < rules.playersPerSide}
          value={nonStriker}
          onChange={setNonStriker}
          placeholder="Non-striker name"
        />
      </Section>
      <Section title="Opening bowler">
        <PlayerField
          players={bowlers}
          canAddNew={bowling.length < rules.playersPerSide}
          value={bowler}
          onChange={setBowler}
          placeholder="Bowler name"
        />
      </Section>
      <Button label="Start Innings" onPress={handleStart} />
    </View>
  );
};

export default StartInnings;
