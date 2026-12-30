import Button from "@/components/ui/Button";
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
import Text from "@/components/ui/Text";
import { Pressable, View } from "react-native";

type BowlerPickerProps = {
  state: MatchState;
  innings: Innings;
  /** The over they would bowl in, counting from 0. */
  overIndex: number;
  addLabel: string;
  onPick: (bowler: PlayerRef) => void;
};

/** Tap someone who can bowl now, or add a new name. */
const BowlerPicker = ({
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
      ? `${formatOvers(bowler.balls)}-${bowler.maidens}-${bowler.runs}-${bowler.wickets}`
      : "";
  };

  return (
    <View>
      {available.map((player) => (
        <Pressable
          key={player.id}
          accessibilityRole="button"
          accessibilityLabel={`Bowl ${player.name}`}
          onPress={() => onPick(player)}
          className="active:opacity-85 mb-3 flex-row items-center justify-between rounded-control border border-rule bg-paper px-4 py-4"
        >
          <Text
            numberOfLines={1}
            className="flex-1 text-base font-bold text-ink"
          >
            {player.name}
          </Text>
          <Text className="ml-3 text-sm text-muted">
            {figuresOf(player.id)} ›
          </Text>
        </Pressable>
      ))}
      {team.length < state.match.rules.playersPerSide ? (
        <Section>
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
