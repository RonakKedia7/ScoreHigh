import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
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
import { Pressable, Text, View } from "react-native";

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
          className="mb-3 flex-row items-center justify-between rounded-2xl border border-border-light bg-surface px-4 py-4"
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text
            numberOfLines={1}
            className="flex-1 text-base font-bold text-text-primary"
          >
            {player.name}
          </Text>
          <Text className="ml-3 text-sm text-text-secondary">
            {figuresOf(player.id)} ›
          </Text>
        </Pressable>
      ))}
      {team.length < state.match.rules.playersPerSide ? (
        <Card>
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
        </Card>
      ) : null}
    </View>
  );
};

export default BowlerPicker;
