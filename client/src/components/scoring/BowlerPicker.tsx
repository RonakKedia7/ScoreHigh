import Button from "@/components/ui/Button";
import ListRow from "@/components/ui/ListRow";
import Section from "@/components/ui/Section";
import Field from "@/components/ui/Field";
import {
  formatOvers,
  whyCannotBowl,
  type Innings,
  type MatchState,
  type PlayerRef,
} from "@/domain";
import { NO_CHOICE, resolvePlayer } from "@/utils/players";
import { useState } from "react";
import { View } from "react-native";

type BowlerPickerProps = {
  title: string;
  state: MatchState;
  innings: Innings;
  /** The over they would bowl in, counting from 0. */
  overIndex: number;
  addLabel: string;
  onPick: (bowler: PlayerRef) => void;
};

/** Tap someone who can bowl now, or add a new name. */
const BowlerPicker = ({
  title,
  state,
  innings,
  overIndex,
  addLabel,
  onPick,
}: BowlerPickerProps) => {
  const [newBowler, setNewBowler] = useState(NO_CHOICE);
  const { bowlingTeam, round, bowlers } = innings;
  const team = state.players[bowlingTeam];
  const available = team.filter(
    (player) =>
      !whyCannotBowl(state, bowlingTeam, round, innings, overIndex, player),
  );

  const figuresOf = (id: string) => {
    const bowler = bowlers.find(({ player }) => player.id === id);
    return bowler
      ? `${formatOvers(bowler.balls)}–${bowler.maidens}–${bowler.runs}–${bowler.wickets}`
      : "";
  };

  const canAdd = team.length < state.match.rules.playersPerSide;

  return (
    <View>
      {available.length > 0 ? (
        <Section title={title}>
          <View className="-mt-3">
            {available.map((player) => (
              <ListRow
                key={player.id}
                label={player.name}
                name={`Bowl ${player.name}`}
                value={figuresOf(player.id)}
                onPress={() => onPick(player)}
              />
            ))}
          </View>
        </Section>
      ) : null}
      {canAdd ? (
        <Section title={available.length > 0 ? "Someone Else" : title}>
          <View className="gap-3">
            <Field
              value={newBowler.name}
              onChangeText={(name) => setNewBowler({ id: null, name })}
              placeholder="New bowler name"
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={40}
            />
            <Button
              label={addLabel}
              onPress={() => onPick(resolvePlayer(team, newBowler))}
            />
          </View>
        </Section>
      ) : null}
    </View>
  );
};

export default BowlerPicker;
