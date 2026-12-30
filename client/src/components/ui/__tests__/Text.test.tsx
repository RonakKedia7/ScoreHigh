import { HEADING, SANS } from "@/constants/fonts";
import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import Text from "../Text";

const fontOf = (text: string) =>
  StyleSheet.flatten(screen.getByText(text).props.style).fontFamily;

test("numbers never use the heading font", async () => {
  await render(<Text heading>Under 19s won by 10 wickets</Text>);
  expect(fontOf("Under 19s won by 10 wickets")).toBe(HEADING);
  expect(fontOf("19")).toBe(SANS);
  expect(fontOf("10")).toBe(SANS);
});

test("text inside a line grows no further than the line", async () => {
  await render(
    <Text maxFontSizeMultiplier={1.3}>
      Target <Text>56</Text>
    </Text>,
  );
  const limitOf = (text: string) =>
    screen.getByText(text).props.maxFontSizeMultiplier;
  expect(limitOf("Target 56")).toBe(1.3);
  expect(limitOf("56")).toBe(1.3);
  await render(<Text>Alone</Text>);
  expect(limitOf("Alone")).toBe(2);
});
