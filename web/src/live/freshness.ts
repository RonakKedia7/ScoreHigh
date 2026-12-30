/** Longer than a change of ends or a new batter takes. */
const QUIET_AFTER = 10;

export type Freshness = { text: string; quiet: boolean };

/** How long ago the last ball reached the server. */
export const freshness = (updatedAt: string, now: number): Freshness => {
  // A clock that is a little off would otherwise say "in 1 minute".
  const minutes = Math.max(0, Math.floor((now - Date.parse(updatedAt)) / 60_000));
  const ago =
    minutes < 1
      ? "just now"
      : minutes < 60
        ? `${minutes} min ago`
        : minutes < 48 * 60
          ? `${Math.floor(minutes / 60)} h ago`
          : `${Math.floor(minutes / 1440)} days ago`;
  return { text: `Updated ${ago}`, quiet: minutes >= QUIET_AFTER };
};
