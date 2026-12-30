import Button from "@/components/ui/Button";
import Plate from "@/components/ui/Plate";
import Rack from "@/components/ui/Rack";
import Section from "@/components/ui/Section";
import Field from "@/components/ui/Field";
import {
  formatOvers,
  whyCannotBowl,
  type Innings,
  type MatchState,
  type PlayerRef,
} from "@scorehigh/engine";
import { NO_CHOICE, resolvePlayer } from "@/utils/players";
import { useState } from "react";
import Text from "@/components/ui/Text";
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
          <Rack>
            {available.map((player) => (
              <Plate
                key={player.id}
                accessibilityLabel={`Bowl ${player.name}`}
                accessibilityHint={figuresOf(player.id)}
                onPress={() => onPick(player)}
                className="min-h-[54px]"
                faceClassName="flex-row justify-between gap-3 px-4 py-2"
              >
                <Text className="flex-1 text-base font-semibold text-ink">
                  {player.name}
                </Text>
                <Text className="text-base text-muted">
                  {figuresOf(player.id)}
                </Text>
              </Plate>
            ))}
          </Rack>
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
