// How far text may grow with the phone's text size setting. Past these limits
// it stays the same, so the scoreboard and scorebook keep their shape.

/** All text, unless it has the tighter limit below. */
export const MAX_SCALE = 1.15;
/** In narrow columns and on keys, where the text is already large or bold. */
export const TIGHT_SCALE = 1.1;
