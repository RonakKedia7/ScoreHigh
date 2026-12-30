import { formatOvers, type MatchState } from "@scorehigh/engine";
import { plainOvers } from "@scorehigh/engine/display";

type TabsProps = {
  state: MatchState;
  selected: number;
  onSelect: (index: number) => void;
};

/** One an innings. The open one joins the page below. */
const Tabs = ({ state, selected, onSelect }: TabsProps) => (
  <div className="flex gap-1.5 overflow-x-auto">
    {state.innings.map(({ round, battingTeam, runs, wickets, balls }, index) => {
      const active = index === selected;
      return (
        <button
          key={index}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(index)}
          className={`min-h-[58px] min-w-[140px] flex-1 rounded-t-control border-t-[3px] px-3 py-2 text-sm ${
            active ? "border-brass bg-page" : "border-forest bg-forest/60"
          }`}
        >
          <span
            className={`block truncate font-semibold ${active ? "text-ink" : "text-ivory"}`}
          >
            {round > 0 ? "SO: " : ""}
            {state.match.teams[battingTeam].name}
          </span>
          <span className={active ? "text-muted" : "text-brassLight"}>
            {runs}/{wickets} ({plainOvers(formatOvers(balls))})
          </span>
        </button>
      );
    })}
  </div>
);

export default Tabs;
