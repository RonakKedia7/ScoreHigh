import { runsPerOver, type Innings } from "..";

/** Round values from 0 up to at least `max`, for the lines across a chart. */
export const runTicks = (max: number): number[] => {
  const top = Math.max(max, 4);
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200].find(
    (size) => top / size <= 4,
  );
  const size = step ?? Math.ceil(top / 400) * 100;
  const count = Math.ceil(top / size);
  return Array.from({ length: count + 1 }, (_, index) => index * size);
};

/** The overs worth writing below a chart, so they never touch. */
export const overTicks = (overs: number): number[] => {
  const step = overs <= 12 ? 1 : overs <= 25 ? 5 : 10;
  return Array.from(
    { length: Math.floor(overs / step) },
    (_, index) => (index + 1) * step,
  );
};

/** A bar with a rounded top, standing square on the line. */
export const barPath = (
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const r = Math.min(4, width / 2, height);
  return `M${x},${y + height}v${r - height}q0,${-r} ${r},${-r}h${width - 2 * r}q${r},0 ${r},${r}v${height - r}z`;
};

/** The latest over with a ball in it, as in the chart of overs. */
export const latestOver = (innings: Innings): number =>
  runsPerOver(innings).at(-1)?.over ?? 1;

/** "Sam & Noor", or "Sam, Noor & Ali" when someone retired hurt. */
export const together = (names: string[]): string =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} & ${names.at(-1)}`;
