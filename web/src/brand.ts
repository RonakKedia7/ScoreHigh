import favicon from "../../client/assets/brand/favicon.svg";
import mark from "../../client/assets/brand/mark.svg";

// The app's own drawings. Next.js gives an imported picture as its address and
// size, but types every SVG as "any".
type Picture = { src: string };

export const FAVICON = (favicon as Picture).src;
export const MARK = (mark as Picture).src;
