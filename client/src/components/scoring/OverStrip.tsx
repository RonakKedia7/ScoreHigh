import Badge from "@/components/ui/Badge";
import BallMarker from "@/components/ui/BallMarker";
import Text from "@/components/ui/Text";
import type { Innings } from "@scorehigh/engine";
import { useShortScreen } from "@/hooks/useShortScreen";
import { overRuns, overText } from "@scorehigh/engine/display";
import { latestMilestone } from "@/utils/milestones";
import { useRef } from "react";
import { ScrollView, View, type ScrollViewInstance } from "react-native";
import Animated, {
  LayoutAnimationConfig,
  ZoomIn,
} from "react-native-reanimated";

const BALLS_IN_OVER = 6;
const BOX = { flexGrow: 1, minWidth: 39 };

/** The latest over ball by ball, with an empty box for each ball still to come. */
const OverStrip = ({ innings }: { innings: Innings }) => {
  const short = useShortScreen();
  const scroller = useRef<ScrollViewInstance>(null);
  const over = innings.overs.at(-1)!;
  const earlier = innings.overs.slice(0, -1).slice(-3).map(overRuns);

  const freeHit = innings.freeHit ? <Badge label="Free hit" /> : null;
  const milestone = latestMilestone(innings);

  const badge =
    freeHit ?? (milestone ? <Badge label={milestone.title} /> : null);
  // A short phone has no room for these beside a badge.
  const toCome = short && badge ? 0 : Math.max(0, BALLS_IN_OVER - over.balls);

  return (
    <View
      className={`border-y border-rule bg-cream ${short ? "py-1.5" : "py-2.5"}`}
    >
      {short ? null : (
        <View className="mb-2 min-h-[24px] flex-row items-center justify-between px-5">
          {milestone ? (
            // Takes the place of the over's runs until the next ball.
            <Animated.View
              entering={ZoomIn.duration(180)}
              style={{ flexShrink: 1, marginRight: 12 }}
            >
              <Badge label={`${milestone.title} for ${milestone.name}`} />
            </Animated.View>
          ) : (
            <Text className="text-sm font-semibold text-ink">
              {overText(innings)}
            </Text>
          )}
          {freeHit ??
            (earlier.length > 0 ? (
              <Text className="text-sm text-muted">
                Before: {earlier.join(", ")}
              </Text>
            ) : null)}
        </View>
      )}
      <View className="flex-row items-center">
        <ScrollView
          ref={scroller}
          horizontal
          accessibilityLabel={overText(innings)}
          showsHorizontalScrollIndicator={false}
          // A long over keeps its latest ball in view.
          onContentSizeChange={() =>
            scroller.current?.scrollToEnd({ animated: false })
          }
          // Boxes fill the line, until there are too many for it.
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20 }}
        >
          {/* Each new ball pops in. Those already there stay still. */}
          <LayoutAnimationConfig skipEntering>
            {over.deliveries.map((ball, index) => (
              <Animated.View
                key={index}
                entering={ZoomIn.duration(140)}
                style={BOX}
              >
                <BallMarker ball={ball} />
              </Animated.View>
            ))}
          </LayoutAnimationConfig>
          {Array.from({ length: toCome }, (_, index) => (
            <View
              key={`to-come-${index}`}
              className="-ml-px h-10 border border-ruleDark"
              style={BOX}
            />
          ))}
        </ScrollView>
        {short && badge ? <View className="px-3">{badge}</View> : null}
      </View>
    </View>
  );
};

export default OverStrip;
