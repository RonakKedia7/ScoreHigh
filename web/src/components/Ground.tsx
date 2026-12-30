/** The colours are in globals.css: daylight, or floodlights in the dark theme. */
const fill = (name: string) => ({ fill: `var(--ground-${name})` });

/** Mown stripes, running towards the horizon. */
const STRIPES = Array.from({ length: 12 }, (_, index) => {
  const far = 200 + index * 100;
  const near = -2000 + index * 466;
  return `M${far} 520H${far + 50}L${near + 233} 900H${near}Z`;
}).join("");

const Trees = () => (
  <path
    style={fill("trees")}
    d="M0 530V478q30-34 62-12q22-40 66-16q34-26 62 10q40-30 74 0q34-22 60 8q44-34 80-2q36-26 66 6q40-30 78-4q36-28 70 4q40-26 76-2q34-30 72 2q38-28 74 0q40-30 72 4q36-26 74-2q38-30 76 2q34-26 70 0q40-28 74 4q36-30 74-2q38-24 70 6q38-30 72 0q34-22 60 6q40-28 68 6V530Z"
  />
);

const Floodlight = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <circle cy="150" r="190" fill="url(#glow)" />
    <path style={fill("steel")} d="M-4 190h8l7 340h-22Z" />
    <rect style={fill("steel")} x="-44" y="108" width="88" height="84" rx="5" />
    {[0, 1, 2].flatMap((row) =>
      [0, 1, 2, 3].map((column) => (
        <circle
          key={`${row}-${column}`}
          style={fill("lamp")}
          cx={-30 + column * 20}
          cy={125 + row * 25}
          r="7"
        />
      )),
    )}
  </g>
);

const Clubhouse = () => (
  <g transform="translate(-300 418)">
    <path style={fill("roof")} d="M-14 44L30 6H190L234 44ZM92 6V-14H128V6Z" />
    <rect style={fill("wall")} y="44" width="220" height="68" />
    <path style={fill("window")} d="M16 58h34v24H16ZM66 58h34v24H66ZM120 58h34v24h-34ZM170 58h34v24h-34Z" />
    <path style={fill("rail")} d="M-8 94H228v5H-8ZM0 99h4v13H0ZM54 99h4v13h-4ZM108 99h4v13h-4ZM162 99h4v13h-4ZM216 99h4v13h-4Z" />
  </g>
);

const Stumps = () => (
  <g transform="translate(66 640)">
    <ellipse style={fill("shade")} cx="34" cy="172" rx="72" ry="9" />
    {[0, 28, 56].map((x) => (
      <g key={x}>
        <rect style={fill("wood")} x={x} width="12" height="172" rx="5" />
        <rect style={fill("grain")} x={x + 8} y="4" width="4" height="166" rx="2" />
      </g>
    ))}
    <path style={fill("wood")} d="M3 -6h29v6H3ZM36 -6h29v6H36Z" />
  </g>
);

const BatAndBall = () => (
  <g transform="translate(-14 0)">
    <ellipse style={fill("shade")} cx="-88" cy="814" rx="92" ry="10" />
    <g transform="translate(-70 812) rotate(12)">
      <path style={fill("wood")} d="M-21 -8V-142q0-14 14-18H7q14 4 14 18V-8q-21 14-42 0Z" />
      <path style={fill("grain")} d="M-2 -158H2V-2H-2Z" />
      <rect style={fill("grip")} x="-6" y="-232" width="12" height="76" rx="6" />
    </g>
    <circle style={fill("ball")} cx="-146" cy="794" r="19" />
    <path
      d="M-158 780q14 14 24 28"
      fill="none"
      stroke="var(--ground-rail)"
      strokeWidth="2.5"
      strokeDasharray="4 2.5"
    />
  </g>
);

const LAYER = "absolute inset-y-0 h-full w-1/2 overflow-visible";

/**
 * A cricket ground behind the page, for screens wide enough to show it. The two
 * halves hold on to the edges, so the pages in the middle never hide them.
 */
const Ground = () => (
  <div
    aria-hidden
    className="ground pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden lg:block"
  >
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--ground-skyTop)" />
          <stop offset="1" stopColor="var(--ground-skyLow)" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="var(--ground-glow)" />
          <stop offset="1" stopColor="var(--ground-glow)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="530" fill="url(#sky)" />
      <Trees />
      <rect style={fill("grass")} y="520" width="1600" height="380" />
      <path style={fill("stripe")} d={STRIPES} />
      <path
        d="M-20 604Q800 520 1620 604"
        fill="none"
        stroke="var(--ground-rail)"
        strokeWidth="5"
      />
    </svg>
    <svg viewBox="0 0 400 900" preserveAspectRatio="xMinYMid meet" className={`${LAYER} left-0`}>
      <Floodlight x={78} />
      <Stumps />
    </svg>
    <svg viewBox="-400 0 400 900" preserveAspectRatio="xMaxYMid meet" className={`${LAYER} right-0`}>
      <Clubhouse />
      <Floodlight x={-62} />
      <BatAndBall />
    </svg>
  </div>
);

export default Ground;
