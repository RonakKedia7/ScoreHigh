import type { Innings } from "@scorehigh/engine";

export type Milestone = { batterId: string; name: string; title: string };

const MILESTONES = [
  { runs: 200, title: "Double hundred" },
  { runs: 150, title: "150" },
  { runs: 100, title: "Hundred" },
  { runs: 50, title: "Fifty" },
];

/** The landmark a batter reached with the latest ball, if there was one. */
export const latestMilestone = (innings: Innings): Milestone | null => {
  const ball = innings.overs.at(-1)?.deliveries.at(-1);
  const batter = innings.batters.find(
    ({ player }) => player.id === ball?.strikerId,
  );
  if (!ball || !batter) return null;
  const { delivery } = ball;
  if (delivery.kind === "wide" || !delivery.runs) return null;
  if (delivery.runsFrom !== "bat") return null;
  const { ran, short, boundary } = delivery.runs;
  const before = batter.runs - (ran - short + boundary);
  const reached = MILESTONES.find(
    ({ runs }) => batter.runs >= runs && before < runs,
  );
  return reached
    ? {
        batterId: batter.player.id,
        name: batter.player.name,
        title: reached.title,
      }
    : null;
};
