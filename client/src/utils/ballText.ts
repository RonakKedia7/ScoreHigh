import { ballLabel, count, type ScoredDelivery } from "@/domain";

/** What is written in the over's box. A dot ball is a dot, as in a scorebook. */
export const ballMark = (ball: ScoredDelivery) => {
  const label = ballLabel(ball);
  return label === "0" ? "•" : label;
};

/** What a screen reader says for a ball, instead of a code such as 5nb. */
export const spokenBall = ({ delivery, runs, wicket }: ScoredDelivery) => {
  const extra =
    delivery.kind === "wide"
      ? "wide"
      : delivery.kind === "noBall"
        ? "no-ball"
        : "runsFrom" in delivery && delivery.runsFrom === "bye"
          ? "bye"
          : "runsFrom" in delivery && delivery.runsFrom === "legBye"
            ? "leg bye"
            : null;
  return [
    wicket && "wicket",
    extra,
    (runs > 0 || !wicket) && count(runs, "run"),
  ]
    .filter(Boolean)
    .join(", ");
};
