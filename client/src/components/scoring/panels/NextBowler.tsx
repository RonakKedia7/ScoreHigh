import BowlerPicker from "@/components/scoring/BowlerPicker";
import type { Innings, MatchState } from "@scorehigh/engine";
import type { Scorer } from "@/hooks/useScorer";

type NextBowlerProps = { state: MatchState; innings: Innings; scorer: Scorer };

const NextBowler = ({ state, innings, scorer }: NextBowlerProps) => (
  <BowlerPicker
    title="Next Bowler"
    state={state}
    innings={innings}
    overIndex={innings.overs.length}
    addLabel="Add & Start Over"
    onPick={(bowler) => scorer.record({ type: "overStarted", bowler })}
  />
);

export default NextBowler;
