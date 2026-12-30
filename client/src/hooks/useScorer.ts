import type { MatchEvent } from "@scorehigh/engine";
import { useMatchStore, type ActionResult } from "@/stores/useMatchStore";
import { useState } from "react";

/** Records actions and keeps the reason when one is refused. */
export const useScorer = () => {
  const recordEvent = useMatchStore((s) => s.record);
  const undoLast = useMatchStore((s) => s.undo);
  const [error, setError] = useState<string | null>(null);

  const report = (result: ActionResult): boolean => {
    if (result.ok) setError(null);
    else if (!result.ignored) setError(result.reason);
    return result.ok;
  };

  return {
    error,
    setError,
    /** True if it was saved. */
    record: (event: MatchEvent) => report(recordEvent(event)),
    undo: () => report(undoLast()),
  };
};

export type Scorer = ReturnType<typeof useScorer>;
