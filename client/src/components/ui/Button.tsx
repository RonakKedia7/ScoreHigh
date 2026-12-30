import { Pressable } from "react-native";
import Text from "./Text";

const STYLES = {
  primary: { box: "border-pavilion bg-forest", text: "text-ivory" },
  danger: { box: "border-ballDark bg-ball", text: "text-ivory" },
  /** For actions that should stay in the background. */
  quiet: { box: "border-transparent", text: "text-forest" },
  plain: { box: "border-ruleDark bg-paper", text: "text-forest" },
};

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof STYLES;
  /** Extra layout classes, such as flex-1. */
  className?: string;
};

const Button = ({
  label,
  onPress,
  variant = "primary",
  className = "",
}: ButtonProps) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    className={`active:opacity-80 min-h-[52px] items-center justify-center rounded-control border px-3 py-3 ${STYLES[variant].box} ${className}`}
  >
    <Text
      className={`text-center text-base font-semibold ${STYLES[variant].text}`}
    >
      {label}
    </Text>
  </Pressable>
);

export default Button;
