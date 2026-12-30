import { tapFeedback } from "@/utils/haptics";
import type { ReactNode } from "react";
import { Pressable, View, type PressableProps } from "react-native";

const LOOKS = {
  paper: { face: "border-ruleDark bg-paper", edge: "bg-edge" },
  cream: { face: "border-ruleDark bg-cream", edge: "bg-edge" },
  green: { face: "border-forestEdge bg-forest", edge: "bg-forestEdge" },
  red: { face: "border-ballDark bg-ball", edge: "bg-ballDark" },
};

export type PlateLook = keyof typeof LOOKS;

type PlateProps = Omit<PressableProps, "children" | "style"> & {
  look?: PlateLook;
  /** Stays pressed in, as the picked one of a rack does. */
  down?: boolean;
  /** The two pins that a number plate hangs from. */
  pins?: boolean;
  /** A thicker edge and a longer press, for the scoring keys. */
  deep?: boolean;
  /** Its size and place, such as h-16 flex-1. */
  className?: string;
  /** Its padding. */
  faceClassName?: string;
  children: ReactNode;
};

/**
 * Anything that clicks. The face sinks onto its lower edge while it is pressed.
 * The edge is always there behind it, so nothing around the plate moves.
 */
const Plate = ({
  look = "paper",
  down = false,
  pins = false,
  deep = false,
  className = "",
  faceClassName = "",
  children,
  ...props
}: PlateProps) => {
  const { face, edge } = LOOKS[look];
  const pin = `absolute top-1.5 size-1 rounded-full ${down ? "bg-brassLight" : "bg-ruleDark"}`;
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={tapFeedback}
      {...props}
      className={`${deep ? "pb-1.5" : "pb-1"} ${className}`}
    >
      {({ pressed }) => (
        <>
          <View
            className={`absolute inset-x-0 bottom-0 top-2 rounded-plate ${edge}`}
          />
          <View
            className={`grow items-center justify-center rounded-plate border ${face} ${faceClassName} ${
              pressed || down
                ? deep
                  ? "translate-y-1.5"
                  : "translate-y-1"
                : "translate-y-0"
            }`}
          >
            {pins ? (
              <>
                <View className={`left-2 ${pin}`} />
                <View className={`right-2 ${pin}`} />
              </>
            ) : null}
            {children}
          </View>
        </>
      )}
    </Pressable>
  );
};

export default Plate;
