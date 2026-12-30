"use client";

import { useEffect, useState } from "react";
import type { LiveView } from "../live/followMatch";
import { useLiveMatch } from "../live/useLiveMatch";
import MatchPage from "./MatchPage";
import Message from "./Message";

/** On a free plan the server sleeps, and takes up to a minute to wake. */
const SLOW_AFTER = 5_000;

const Loading = () => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Message title="Loading the score">
      {slow
        ? "This can take up to a minute. If it doesn't open, check your internet connection."
        : null}
    </Message>
  );
};

type FollowProps = {
  shareId: string;
  /** What the server already knew. */
  first: LiveView;
};

/** One match, from the first score to the last. */
const Follow = ({ shareId, first }: FollowProps) => {
  const { status, live, connected } = useLiveMatch(shareId, first);
  if (live) return <MatchPage live={live} connected={connected} />;
  if (status === "removed") {
    return (
      <Message title="This match is no longer shared">
        The scorer stopped sharing it, so its page has been deleted.
      </Message>
    );
  }
  if (status === "notFound") {
    return (
      <Message title="No match here yet">
        If the scorer has only just sent you this link, their phone may be
        offline. The score appears here by itself once it connects. Otherwise,
        check that you have the whole link.
      </Message>
    );
  }
  return <Loading />;
};

export default Follow;
