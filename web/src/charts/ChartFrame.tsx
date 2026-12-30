import { overTicks, runTicks } from "@scorehigh/engine/display";
import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

const LEFT = 30;
const RIGHT = 10;
const BOTTOM = 22;
const PLOT_HEIGHT = 180;

export type Plot = {
  /** Where an over ends, from 0 at the left. Parts of an over are fine. */
  x: (overs: number) => number;
  y: (runs: number) => number;
  /** The width of one over. */
  slot: number;
};

type ChartFrameProps = {
  label: string;
  /** How many overs the chart has room for. */
  overs: number;
  maxRuns: number;
  /** Space above the highest value, for marks on top of it. */
  headroom?: number;
  /** From 1. */
  picked: number;
  /** The last over that can be picked. */
  lastOver: number;
  onPick: (over: number) => void;
  /** The figures of the picked over in words, for screen readers. */
  pickedText: string;
  children: (plot: Plot) => ReactNode;
};

const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useLayoutEffect(() => {
    const element = ref.current!;
    const measure = () => setWidth(element.clientWidth || 340);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
};

const STEPS: Record<string, number> = {
  ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1,
  Home: -Infinity, End: Infinity,
};

/** Overs across, runs up. Point at an over, tap it, or use the arrow keys. */
const ChartFrame = ({
  label,
  overs,
  maxRuns,
  headroom = 8,
  picked,
  lastOver,
  onPick,
  pickedText,
  children,
}: ChartFrameProps) => {
  const { ref, width } = useWidth();
  const ticks = runTicks(maxRuns);
  const top = ticks.at(-1)!;
  const slot = (width - LEFT - RIGHT) / overs;
  const height = headroom + PLOT_HEIGHT + BOTTOM;
  const plot: Plot = {
    slot,
    x: (value) => LEFT + value * slot,
    y: (runs) => headroom + PLOT_HEIGHT * (1 - runs / top),
  };

  const pick = (over: number) =>
    onPick(Math.min(lastOver, Math.max(1, over)));
  const pointAt = (event: PointerEvent) =>
    pick(
      Math.ceil(
        (event.clientX - event.currentTarget.getBoundingClientRect().left - LEFT) /
          slot,
      ),
    );
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    pick(picked + step);
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={lastOver}
      aria-valuenow={picked}
      aria-valuetext={pickedText}
      onKeyDown={onKeyDown}
      onPointerDown={pointAt}
      onPointerMove={pointAt}
      className="cursor-pointer touch-pan-y"
    >
      <svg width={width} height={height} aria-hidden className="block">
        <rect
          x={plot.x(picked - 1)}
          width={slot}
          height={headroom + PLOT_HEIGHT}
          className="fill-cream"
        />
        {ticks.map((runs) => (
          <g key={runs}>
            <line
              x1={LEFT}
              x2={width - RIGHT}
              y1={plot.y(runs)}
              y2={plot.y(runs)}
              className={runs === 0 ? "stroke-muted" : "stroke-rule"}
            />
            <text
              x={LEFT - 6}
              y={plot.y(runs) + 4}
              textAnchor="end"
              className="fill-muted text-xs"
            >
              {runs}
            </text>
          </g>
        ))}
        {overTicks(overs).map((over) => (
          <text
            key={over}
            x={plot.x(over - 0.5)}
            y={height - 5}
            textAnchor="middle"
            className="fill-muted text-xs"
          >
            {over}
          </text>
        ))}
        {children(plot)}
      </svg>
    </div>
  );
};

export const WicketKey = () => (
  <span className="flex items-center gap-1.5 text-sm text-muted">
    <span className="size-2.5 rounded-full bg-danger" />
    Wicket
  </span>
);

export default ChartFrame;
