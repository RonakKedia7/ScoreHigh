import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      className="flex-1 bg-ivory"
    >
      <Header
        title={title}
        back={{
          label: "Back",
          onPress: () =>
            router.canGoBack() ? router.back() : router.replace("/"),
        }}
      />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        >
          {children}
        </ScrollView>
        {footer ? (
          <View className="border-t border-rule bg-ivory px-5 py-3">
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Screen;
