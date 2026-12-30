import type { ScoredDelivery } from "@scorehigh/engine";
import {
  ballLook,
  ballMark,
  spokenBall,
  type BallLook,
} from "@scorehigh/engine/display";

const STYLES: Record<BallLook, string> = {
  wicket: "bg-ball text-ivory",
  extra: "bg-cream text-brassDark",
  // A six is underlined, so it differs from a four by more than its number.
  six: "bg-forest text-ivory shadow-[inset_0_-3px_rgb(var(--brass))]",
  four: "bg-forest text-ivory",
  plain: "bg-paper text-ink",
};

/** One ball in its box. Boxes overlap by their border, to share one line. */
const Ball = ({ ball, wide = false }: { ball: ScoredDelivery; wide?: boolean }) => (
  <li
    className={`-ml-px flex h-10 min-w-10 items-center justify-center border border-ruleDark px-1 text-sm font-semibold ${wide ? "flex-1 animate-pop" : ""} ${STYLES[ballLook(ball)]}`}
  >
    <span aria-hidden>{ballMark(ball)}</span>
    <span className="sr-only">{spokenBall(ball)}</span>
  </li>
);

export default Ball;
