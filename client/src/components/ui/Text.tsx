import { SANS, SERIF } from "@/constants/fonts";
import { Children, createContext, useContext, type ReactNode } from "react";
import { Text as NativeText, type TextProps } from "react-native";

type AppTextProps = Omit<TextProps, "style" | "maxFontSizeMultiplier"> & {
  /** How far the phone's text size may enlarge it. See constants/textScale. */
  maxFontSizeMultiplier?: number;
  /** For titles and team names. Numbers in them still use the sans. */
  serif?: boolean;
};

/** The serif's digits rise and fall like letters, so they read poorly. */
const withPlainNumbers = (children: ReactNode, limit: number) =>
  Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number"
      ? String(child)
          .split(/(\d+)/)
          .map((part, index) =>
            // Splitting on a group puts the numbers at the odd places.
            index % 2 === 1 ? (
              <NativeText
                key={index}
                maxFontSizeMultiplier={limit}
                style={{ fontFamily: SANS }}
              >
                {part}
              </NativeText>
            ) : (
              part
            ),
          )
      : child,
  );

/** Text inside other text grows no further than the text around it. */
const ScaleLimit = createContext(2);

/** Every piece of text. Digits share one width, so figures line up. */
const Text = ({
  serif = false,
  children,
  maxFontSizeMultiplier,
  ...props
}: AppTextProps) => {
  const inherited = useContext(ScaleLimit);
  const limit = maxFontSizeMultiplier ?? inherited;
  return (
    <ScaleLimit value={limit}>
      <NativeText
        {...props}
        maxFontSizeMultiplier={limit}
        // Not a list: NativeWind would add to it in place and keep old classes.
        style={{
          fontFamily: serif ? SERIF : SANS,
          fontVariant: ["tabular-nums"],
        }}
      >
        {serif ? withPlainNumbers(children, limit) : children}
      </NativeText>
    </ScaleLimit>
  );
};

export default Text;
