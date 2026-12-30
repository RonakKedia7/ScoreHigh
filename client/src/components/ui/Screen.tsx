import { useRouter } from "expo-router";
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Page from "./Page";
import BookPage from "./BookPage";
import DoubleRule from "./DoubleRule";
import FormScroll from "./FormScroll";
import Header from "./Header";

type ScreenProps = {
  title: string;
  children: ReactNode;
  /** Stays in view below the scrolling content. */
  footer?: ReactNode;
};

/** A titled page with a back button that keeps inputs above the keyboard. */
const Screen = ({ title, children, footer }: ScreenProps) => {
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const [footerHeight, setFooterHeight] = useState(0);
  return (
    <Page>
      <Header
        title={title}
        back={{
          label: "Back",
          onPress: () =>
            router.canGoBack() ? router.back() : router.replace("/"),
        }}
      >
        <DoubleRule />
      </Header>
      <FormScroll clearance={(footer ? footerHeight : 0) + 24}>
        <BookPage>{children}</BookPage>
      </FormScroll>
      {footer ? (
        // Rides up on the keyboard, less the edge that Page already keeps clear.
        <KeyboardStickyView offset={{ closed: 0, opened: bottom }}>
          <View
            className="border-t border-rule bg-page px-5 py-3"
            onLayout={({ nativeEvent }) =>
              setFooterHeight(nativeEvent.layout.height)
            }
          >
            {footer}
          </View>
        </KeyboardStickyView>
      ) : null}
    </Page>
  );
};

export default Screen;
