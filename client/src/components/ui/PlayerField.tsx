import type { PlayerRef } from "@scorehigh/engine";
import type { PlayerChoice } from "@/utils/players";
import { View } from "react-native";
import Choices from "./Choices";
import Field from "./Field";

type PlayerFieldProps = {
  /** Named players who can be picked. */
  players: PlayerRef[];
  value: PlayerChoice;
  onChange: (value: PlayerChoice) => void;
  /** Hidden once the team has all its players. */
  canAddNew?: boolean;
  placeholder?: string;
  /** Note after a name, such as "bowler". */
  noteFor?: (player: PlayerRef) => string | null;
};

/** Pick a player by tapping a known name or typing a new one. */
const PlayerField = ({
  players,
  value,
  onChange,
  canAddNew = true,
  placeholder = "New player name",
  noteFor,
}: PlayerFieldProps) => (
  <View className="gap-3">
    {players.length > 0 ? (
      <Choices
        options={players.map((player) => {
          const note = noteFor?.(player);
          return {
            value: player.id,
            label: note ? `${player.name} (${note})` : player.name,
          };
        })}
        value={value.id}
        onChange={(id) =>
          onChange(
            id === value.id
              ? { id: null, name: "" }
              : { id, name: players.find((p) => p.id === id)!.name },
          )
        }
      />
    ) : null}
    {canAddNew ? (
      <Field
        value={value.id ? "" : value.name}
        onChangeText={(name) => onChange({ id: null, name })}
        placeholder={placeholder}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={40}
      />
    ) : null}
  </View>
);

export default PlayerField;
