import { SANS, SERIF } from "@/constants/fonts";
import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import Text from "../Text";

const fontOf = (text: string) =>
  StyleSheet.flatten(screen.getByText(text).props.style).fontFamily;

test("numbers never use the serif", async () => {
  await render(<Text serif>Under 19s won by 10 wickets</Text>);
  expect(fontOf("Under 19s won by 10 wickets")).toBe(SERIF);
  expect(fontOf("19")).toBe(SANS);
  expect(fontOf("10")).toBe(SANS);
});
