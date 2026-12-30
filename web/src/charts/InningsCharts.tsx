import {
  inningsToCompare,
  type Innings,
  type MatchState,
} from "@scorehigh/engine";
import ComparisonChart from "./ComparisonChart";
import OversChart from "./OversChart";
import PartnershipChart from "./PartnershipChart";

export type Side = { fill: string; stroke: string; background: string };

/** A side keeps its colour in every chart: green batted first, brass second. */
const SIDES: Side[] = [
  { fill: "fill-leaf", stroke: "stroke-leaf", background: "bg-leaf" },
  { fill: "fill-brass", stroke: "stroke-brass", background: "bg-brass" },
];

type InningsChartsProps = { state: MatchState; innings: Innings };

/** The same three charts as in the app. */
const InningsCharts = ({ state, innings }: InningsChartsProps) => {
  const played = inningsToCompare(state, innings);
  const side = SIDES[played.indexOf(innings)];
  return (
    <>
      <OversChart innings={innings} side={side} />
      <ComparisonChart state={state} innings={played} sides={SIDES} />
      <PartnershipChart innings={innings} side={side} />
    </>
  );
};

export default InningsCharts;
