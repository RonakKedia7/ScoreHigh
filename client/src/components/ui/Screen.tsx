import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Page from "./Page";
import BookPage from "./BookPage";
import DoubleRule from "./DoubleRule";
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
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <BookPage>{children}</BookPage>
        </ScrollView>
        {footer ? (
          <View className="border-t border-rule bg-page px-5 py-3">
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </Page>
  );
};

export default Screen;
