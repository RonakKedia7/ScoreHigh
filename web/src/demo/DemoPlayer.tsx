"use client";

import { useState } from "react";
import MatchPage from "../components/MatchPage";
import { useDemo } from "./useDemo";

/** The page that viewers see, playing a made-up match without the server. */
const DemoPlayer = () => {
  const [paused, setPaused] = useState(false);
  const live = useDemo(paused);
  return (
    <>
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto flex max-w-2xl items-center lg:max-w-[1064px] justify-between gap-4 px-5 py-2">
          <p className="text-sm">
            A made-up match that replays by itself, a ball every 2 seconds.
          </p>
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            className="min-h-11 shrink-0 rounded-plate border border-b-2 border-edge bg-paper px-4 text-sm font-semibold"
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
      <MatchPage live={live} connected demo />
    </>
  );
};

export default DemoPlayer;
