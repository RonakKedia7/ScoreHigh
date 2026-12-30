import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useInitialMatchSetup } from "@/stores/useInitialMatchSetup";
import { useScoringStore } from "@/stores/useScoringStore";

jest.mock("@/global.css", () => ({}));

// Mounts the real routes so an SDK or dependency change that breaks
// rendering or navigation fails here rather than on a device.

const startMatch = () => {
  useInitialMatchSetup.setState({ teamA: "Alpha", teamB: "Beta", overs: "5" });
  useScoringStore.getState().resetScoringStore();
  useScoringStore.getState().initializeMatch({
    teamAName: "Alpha",
    teamBName: "Beta",
    battingTeam: "teamA",
    strikerName: "Striker",
    nonStrikerName: "NonStriker",
    bowlerName: "Bowler",
    matchRules: useInitialMatchSetup.getState().matchRules,
    maxOvers: 5,
  });
};

beforeEach(startMatch);

test.each([
  ["/", "Create Match"],
  ["/advanced-settings", "Settings"],
  ["/opening-players", "Select Opening Players"],
  ["/scoring", "THIS OVER"],
  ["/new-bowler", "New Bowler"],
  ["/wicket", "Runs Before Wicket"],
  ["/retire-batsman?type=hurt", "Retire Hurt"],
  ["/scorecard", "Scorecard"],
])("renders %s", async (initialUrl, text) => {
  await renderRouter("./src/app", { initialUrl });

  expect(screen.getAllByText(text).length).toBeGreaterThan(0);
});

test("scores a ball from the control pad", async () => {
  await renderRouter("./src/app", { initialUrl: "/scoring" });

  await fireEvent.press(screen.getAllByText("4").at(-1)!);

  expect(useScoringStore.getState().innings1.totalRuns).toBe(4);
});

test("asks for a new bowler when the over ends", async () => {
  await renderRouter("./src/app", { initialUrl: "/scoring" });

  for (let ball = 0; ball < 6; ball++) {
    await fireEvent.press(screen.getAllByText("2").at(-1)!);
  }

  expect(screen).toHavePathname("/new-bowler");
});
