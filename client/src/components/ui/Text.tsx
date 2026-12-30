import { SANS, SERIF } from "@/constants/fonts";
import { Text as NativeText, type TextProps } from "react-native";

type AppTextProps = Omit<TextProps, "style"> & {
  /** For titles and team names. Everything else is sans. */
  serif?: boolean;
};

/** Every piece of text. Digits share one width, so figures line up. */
const Text = ({ serif = false, ...props }: AppTextProps) => (
  <NativeText
    {...props}
    // Not a list: NativeWind would add to it in place and keep old classes.
    style={{
      fontFamily: serif ? SERIF : SANS,
      fontVariant: ["tabular-nums"],
    }}
  />
);

export default Text;
