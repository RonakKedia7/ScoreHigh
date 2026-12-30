import Text from "@/components/ui/Text";
import { SANS } from "@/constants/fonts";
import { useColors } from "@/hooks/useTheme";
import { overTicks, runTicks } from "@scorehigh/engine/display";
import { useState, type ReactNode } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";

const LEFT = 30;
const RIGHT = 10;
const BOTTOM = 22;
const PLOT_HEIGHT = 160;

export type Plot = {
  /** Where an over ends, from 0 at the left. Parts of an over are fine. */
  x: (overs: number) => number;
  y: (runs: number) => number;
  /** The width of one over. */
  slot: number;
};

type ChartFrameProps = {
  /** Read out before the figures of the picked over. */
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

/**
 * Overs across, runs up. Tap an over to pick it. The axis is drawn with the
 * chart, so its numbers are SVG text and don't follow the phone's text size.
 */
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
  const colors = useColors();
  const window = useWindowDimensions();
  // The page's margins, until the real width is known.
  const [width, setWidth] = useState(window.width - 40);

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

  return (
    <Pressable
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: pickedText }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={({ nativeEvent }) =>
        pick(picked + (nativeEvent.actionName === "increment" ? 1 : -1))
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onPress={({ nativeEvent }) =>
        pick(Math.ceil((nativeEvent.locationX - LEFT) / slot))
      }
    >
      {/* Touches belong to the whole chart, so they are measured from its edge. */}
      <View pointerEvents="none">
        <Svg width={width} height={height}>
          <Rect
            x={plot.x(picked - 1)}
            y={0}
            width={slot}
            height={headroom + PLOT_HEIGHT}
            fill={colors.cream}
          />
          {ticks.map((runs) => (
            <Line
              key={runs}
              x1={LEFT}
              x2={width - RIGHT}
              y1={plot.y(runs)}
              y2={plot.y(runs)}
              stroke={runs === 0 ? colors.muted : colors.rule}
              strokeWidth={1}
            />
          ))}
          {ticks.map((runs) => (
            <SvgText
              key={runs}
              x={LEFT - 6}
              y={plot.y(runs) + 4}
              textAnchor="end"
              fontFamily={SANS}
              fontSize={13}
              fill={colors.muted}
            >
              {runs}
            </SvgText>
          ))}
          {overTicks(overs).map((over) => (
            <SvgText
              key={over}
              x={plot.x(over - 0.5)}
              y={height - 5}
              textAnchor="middle"
              fontFamily={SANS}
              fontSize={13}
              fill={colors.muted}
            >
              {over}
            </SvgText>
          ))}
          {children(plot)}
        </Svg>
      </View>
    </Pressable>
  );
};

/** What a mark on the chart means. */
export const KeyDot = ({ color, label }: { color: string; label: string }) => (
  <View className="flex-row items-center gap-1.5">
    <View
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: color }}
    />
    <Text className="text-sm text-muted">{label}</Text>
  </View>
);

export default ChartFrame;
