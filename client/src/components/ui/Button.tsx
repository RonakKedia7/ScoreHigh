import { Pressable } from "react-native";
import Plate, { type PlateLook } from "./Plate";
import Text from "./Text";

const STYLES: Record<string, { look: PlateLook; text: string }> = {
  primary: { look: "green", text: "text-ivory" },
  danger: { look: "red", text: "text-ivory" },
  plain: { look: "paper", text: "text-leaf" },
};

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** "quiet" is only words, for actions that should stay in the background. */
  variant?: "primary" | "danger" | "plain" | "quiet";
  /** Extra layout classes, such as flex-1. */
  className?: string;
};

const Button = ({
  label,
  onPress,
  variant = "primary",
  className = "",
}: ButtonProps) => {
  if (variant === "quiet") {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        className={`min-h-[52px] items-center justify-center px-3 py-3 active:opacity-60 ${className}`}
      >
        <Text className="text-center text-base font-semibold text-leaf">
          {label}
        </Text>
      </Pressable>
    );
  }
  const { look, text } = STYLES[variant];
  return (
    <Plate
      look={look}
      onPress={onPress}
      className={`min-h-[56px] ${className}`}
      faceClassName="px-3 py-3"
    >
      <Text className={`text-center text-base font-semibold ${text}`}>
        {label}
      </Text>
    </Plate>
  );
};

export default Button;
