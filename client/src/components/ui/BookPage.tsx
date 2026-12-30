import type { ReactNode } from "react";
import { View } from "react-native";

/** A page of the scorebook, with the double red line down its margin. */
const BookPage = ({ children }: { children: ReactNode }) => (
  <View className="grow pb-8 pl-[22px] pr-[18px] pt-5">
    <View className="absolute bottom-0 left-2 top-0 w-[4px] border-x border-margin" />
    {children}
  </View>
);

export default BookPage;
