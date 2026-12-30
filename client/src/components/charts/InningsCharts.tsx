import { inningsToCompare, type Innings, type MatchState } from "@scorehigh/engine";
import { useColors } from "@/hooks/useTheme";
import ComparisonChart from "./ComparisonChart";
import OversChart from "./OversChart";
import PartnershipChart from "./PartnershipChart";

type InningsChartsProps = { state: MatchState; innings: Innings };

/** Everything the scorecard shows as pictures. */
const InningsCharts = ({ state, innings }: InningsChartsProps) => {
  const { leaf, brass } = useColors();
  const played = inningsToCompare(state, innings);
  // A side keeps its colour in every chart: green batted first, brass second.
  const lines = [leaf, brass];
  const color = lines[played.indexOf(innings)];
  return (
    <>
      <OversChart innings={innings} color={color} />
      <ComparisonChart state={state} innings={played} colors={lines} />
      <PartnershipChart innings={innings} color={color} />
    </>
  );
};

export default InningsCharts;
