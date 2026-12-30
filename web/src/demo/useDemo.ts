import type { LiveMatch } from "@scorehigh/server/live";
import { useEffect, useMemo, useState } from "react";
import { createDemo } from "./demoMatch";

const BALL_EVERY = 2_000;
/** Long enough to read the result. */
const START_AGAIN_AFTER = 12_000;

/** Plays the demo from the chase to the result, over and over. */
export const useDemo = (paused: boolean): LiveMatch => {
  const demo = useMemo(() => createDemo(), []);
  const [shown, setShown] = useState(demo.from);
  const finished = shown >= demo.events.length;

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(
      () => setShown(finished ? demo.from : shown + 1),
      finished ? START_AGAIN_AFTER : BALL_EVERY,
    );
    return () => clearTimeout(timer);
  }, [demo, paused, shown, finished]);

  return useMemo(
    () => ({
      match: demo.match,
      events: demo.events.slice(0, shown).map((event, index) => ({
        id: `${index}`,
        recordedAt: demo.match.createdAt,
        event,
      })),
      revision: shown,
      updatedAt: demo.match.createdAt,
    }),
    [demo, shown],
  );
};
