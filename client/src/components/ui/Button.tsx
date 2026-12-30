import { Pressable, Text } from "react-native";

const STYLES = {
  primary: { box: "bg-primary", text: "text-text-inverse" },
  danger: { box: "bg-danger", text: "text-text-inverse" },
  plain: {
    box: "border border-border-light bg-surface",
    text: "text-text-primary",
  },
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
    className={`items-center justify-center rounded-2xl px-3 py-4 ${STYLES[variant].box} ${className}`}
    style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
  >
    <Text className={`text-center text-base font-black ${STYLES[variant].text}`}>
      {label}
    </Text>
  </Pressable>
);

export default Button;
