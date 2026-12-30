import type { LiveMatch } from "@scorehigh/server/live";
import { inningsInPlay } from "@scorehigh/engine";
import { useEffect, useMemo, useState } from "react";
import InningsCharts from "../charts/InningsCharts";
import { replayLive, scoreTitle } from "../live/replayLive";
import AtTheCrease from "./AtTheCrease";
import Message from "./Message";
import OverStrip from "./OverStrip";
import ScoreHeader from "./ScoreHeader";
import Scorecard from "./Scorecard";
import Tabs from "./Tabs";

type MatchPageProps = { live: LiveMatch; connected: boolean | null };

const MatchPage = ({ live, connected }: MatchPageProps) => {
  const state = useMemo(() => replayLive(live), [live]);
  // Follows the innings being played, until another is picked.
  const [picked, setPicked] = useState<number | null>(null);
  const [view, setView] = useState<"card" | "charts">("card");

  const title = state ? scoreTitle(state) : "Live score";
  useEffect(() => {
    document.title = `${title} – ScoreHigh`;
  }, [title]);

  if (!state) {
    return (
      <Message title="Refresh this page">
        It is too old to show the latest balls.
      </Message>
    );
  }

  const playing = inningsInPlay(state);
  // An undo can take back an innings that was picked.
  const selected = Math.min(
    picked ?? state.innings.length - 1,
    state.innings.length - 1,
  );
  const shown = state.innings.at(selected);
  return (
    <>
      <ScoreHeader state={state} updatedAt={live.updatedAt} connected={connected} />
      <main className="mx-auto max-w-2xl">
        {playing ? (
          <>
            <AtTheCrease innings={playing} />
            <OverStrip innings={playing} />
          </>
        ) : null}
        {shown ? (
          <>
            <div
              className={`bg-pavilion px-4 ${playing ? "mt-5 pt-3 sm:rounded-t-card" : ""}`}
            >
              <Tabs state={state} selected={selected} onSelect={setPicked} />
            </div>
            <div className="relative pb-8 pl-[22px] pr-[18px] pt-5">
              {/* The double red line down a scorebook's margin. */}
              <div className="absolute inset-y-0 left-2 w-1 border-x border-margin" />
              <div className="mb-6 grid grid-cols-2 gap-1 rounded-control bg-tray p-1">
                {(["card", "charts"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={view === option}
                    onClick={() => setView(option)}
                    className={`min-h-11 rounded-plate font-semibold ${
                      view === option ? "bg-forest text-ivory" : "text-ink"
                    }`}
                  >
                    {option === "card" ? "Scorecard" : "Charts"}
                  </button>
                ))}
              </div>
              {view === "card" ? (
                <Scorecard key={selected} state={state} innings={shown} />
              ) : (
                <InningsCharts key={selected} state={state} innings={shown} />
              )}
            </div>
          </>
        ) : (
          <p className="px-5 py-8 text-muted">
            The score appears here by itself once play starts.
          </p>
        )}
      </main>
    </>
  );
};

export default MatchPage;
