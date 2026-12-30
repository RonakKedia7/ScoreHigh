import type { Delivery, Runs } from "@scorehigh/engine";

export type BallKind = Delivery["kind"];
export type RunsFrom = "bat" | "bye" | "legBye";

export type BallInput = {
  kind: BallKind;
  /** Ignored for a wide, where every run is a wide. */
  runsFrom?: RunsFrom;
  /** Null for a wicket on which no runs can count. */
  runs: Runs | null;
  wicket?: Delivery["wicket"];
  mustRebowl?: boolean;
};

/** Builds a delivery from what the scorer picked. The engine still checks it. */
export const makeDelivery = ({
  kind,
  runsFrom = "bat",
  runs,
  wicket = null,
  mustRebowl = false,
}: BallInput): Delivery =>
  ({
    type: "delivery",
    kind,
    ...(kind === "fair" && { mustRebowl }),
    ...(kind !== "wide" && runs && { runsFrom }),
    runs,
    wicket,
  }) as Delivery;

/**
 * What a run button means: 4 is a boundary, 6 off the bat is a six, and higher
 * totals are runs plus a boundary. Anything else goes through "Detailed ball".
 */
export const usualRuns = (total: number, offBat: boolean): Runs => {
  if (total === 6 && offBat) return { ran: 0, short: 0, boundary: 6 };
  if (total >= 4) return { ran: total - 4, short: 0, boundary: 4 };
  return { ran: total, short: 0, boundary: 0 };
};
