import type { PlayerRef } from "@scorehigh/engine";
import { newId } from "./newId";

/** A player tapped in the list (`id` set) or typed in (`id` null). */
export type PlayerChoice = { id: string | null; name: string };

export const NO_CHOICE: PlayerChoice = { id: null, name: "" };

/**
 * The player meant by a choice. Typing the name of someone already in the team
 * means that person, so nobody ends up on the scorecard twice.
 */
export const resolvePlayer = (
  team: PlayerRef[],
  { id, name }: PlayerChoice,
): PlayerRef => {
  const trimmed = name.trim();
  if (id) return { id, name: trimmed };
  const known = team.find(
    (player) => player.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return known ?? { id: newId(), name: trimmed };
};
