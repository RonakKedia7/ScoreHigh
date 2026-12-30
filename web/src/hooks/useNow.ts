import { useSyncExternalStore } from "react";

const EVERY = 15_000;

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, EVERY);
  return () => clearInterval(timer);
};
/** Whole steps, because it has to be the same until the next one. */
const read = () => Math.ceil(Date.now() / EVERY) * EVERY;

/**
 * The time, renewed often enough for "3 min ago". Null in the page that the
 * server makes, as its clock would disagree with the browser's.
 */
export const useNow = (): number | null =>
  useSyncExternalStore(subscribe, read, () => null);
