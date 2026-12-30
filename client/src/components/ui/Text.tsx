import { SANS, SERIF } from "@/constants/fonts";
import { Text as NativeText, type TextProps } from "react-native";

type AppTextProps = TextProps & {
  /** For titles and team names. Everything else is sans. */
  serif?: boolean;
};

/** Every piece of text. Digits share one width, so figures line up. */
const Text = ({ serif = false, style, ...props }: AppTextProps) => (
  <NativeText
    {...props}
    style={[
      { fontFamily: serif ? SERIF : SANS, fontVariant: ["tabular-nums"] },
      style,
    ]}
  />
);

export default Text;
