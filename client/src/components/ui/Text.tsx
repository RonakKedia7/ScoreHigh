import { SANS, SERIF } from "@/constants/fonts";
import { Children, type ReactNode } from "react";
import { Text as NativeText, type TextProps } from "react-native";

type AppTextProps = Omit<TextProps, "style"> & {
  /** For titles and team names. Numbers in them still use the sans. */
  serif?: boolean;
};

/** The serif's digits rise and fall like letters, so they read poorly. */
const withPlainNumbers = (children: ReactNode) =>
  Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number"
      ? String(child)
          .split(/(\d+)/)
          .map((part, index) =>
            // Splitting on a group puts the numbers at the odd places.
            index % 2 === 1 ? (
              <NativeText key={index} style={{ fontFamily: SANS }}>
                {part}
              </NativeText>
            ) : (
              part
            ),
          )
      : child,
  );

/** Every piece of text. Digits share one width, so figures line up. */
const Text = ({ serif = false, children, ...props }: AppTextProps) => (
  <NativeText
    {...props}
    // Not a list: NativeWind would add to it in place and keep old classes.
    style={{
      fontFamily: serif ? SERIF : SANS,
      fontVariant: ["tabular-nums"],
    }}
  >
    {serif ? withPlainNumbers(children) : children}
  </NativeText>
);

export default Text;
