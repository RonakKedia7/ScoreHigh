import {
  act,
  fireEvent,
  renderHook,
  renderRouter,
  screen,
} from "expo-router/testing-library";
import { router } from "expo-router";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

import { resultText, type MatchRules } from "@scorehigh/engine";
import { makeMatch } from "@scorehigh/engine/testing";
import { useTheme } from "@/hooks/useTheme";
import { getMatchRepository } from "@/storage";
import type { openTestDatabase } from "@/storage/testing";
import { useDialog } from "@/stores/useDialog";
import { recallRules, STANDARD_RULES } from "@/stores/useMatchSetup";
import { useMatchStore } from "@/stores/useMatchStore";
import { useSharing } from "@/stores/useSharing";
import { usePreferences } from "@/stores/usePreferences";
import { scorecardHtml } from "@/utils/scorecardHtml";

// Scores matches by pressing the real buttons, saving to a real database file.

jest.mock("@/global.css", () => ({}));
let mockPath: string;
let mockClose: () => void;
jest.mock("expo-sqlite", () => ({
  openDatabaseSync: () => {
    const { openTestDatabase: open } = jest.requireActual<{
      openTestDatabase: typeof openTestDatabase;
    }>("@/storage/testing");
    const { db, close } = open(mockPath);
    mockClose = close;
    return db;
  },
}));

const mockKeyValues = new Map<string, string>();
jest.mock("expo-sqlite/kv-store", () => ({
  __esModule: true,
  default: {
    getItemSync: (key: string) => mockKeyValues.get(key) ?? null,
    setItemSync: (key: string, value: string) => mockKeyValues.set(key, value),
  },
}));
jest.mock("react-native-keyboard-controller", () =>
  jest.requireActual("react-native-keyboard-controller/jest"),
);
const mockSecrets = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItem: (name: string) => mockSecrets.get(name) ?? null,
  setItem: (name: string, value: string) => mockSecrets.set(name, value),
  deleteItemAsync: async (name: string) => mockSecrets.delete(name),
}));
let mockByte = 0;
jest.mock("expo-crypto", () => ({
  getRandomBytes: (count: number) =>
    Uint8Array.from({ length: count }, () => (mockByte = (mockByte + 89) % 256)),
}));
const mockCopy = jest.fn(async (_text: string) => true);
jest.mock("expo-clipboard", () => ({
  setStringAsync: (text: string) => mockCopy(text),
}));
jest.mock("@/sharing/config", () => ({
  SERVER_URL: "https://server.test",
  liveLink: (shareId: string) => `https://server.test/v1/matches/${shareId}`,
}));
const mockKeepAwake = jest.fn();
jest.mock("expo-keep-awake", () => ({
  useKeepAwake: () => mockKeepAwake(),
}));
const mockTap = jest.fn(async () => {});
const mockPrint = jest.fn(async () => {});
jest.mock("expo-print", () => ({ printAsync: () => mockPrint() }));
jest.mock("expo-haptics", () => ({
  impactAsync: () => mockTap(),
  performAndroidHapticsAsync: () => mockTap(),
  ImpactFeedbackStyle: { Light: "light" },
  AndroidHaptics: { Keyboard_Tap: "keyboard-tap" },
}));

const folder = mkdtempSync(join(tmpdir(), "scorehigh-"));
mockPath = join(folder, "scorehigh.db");
afterAll(() => {
  mockClose();
  rmSync(folder, { recursive: true });
});

/** renderRouter freezes the clock, so move it on or presses are double taps. */
const pressOnly = async (name: string | RegExp) => {
  jest.setSystemTime(Date.now() + 1000);
  await fireEvent.press(screen.getAllByRole("button", { name }).at(-1)!);
};
/** Presses a button, and says yes if it asks for confirmation. */
const press = async (name: string | RegExp) => {
  await pressOnly(name);
  const action = useDialog.getState().dialog?.action;
  if (action) await pressOnly(action.label);
};
const type = (placeholder: string, text: string) =>
  fireEvent.changeText(
    screen.getAllByPlaceholderText(placeholder).at(-1)!,
    text,
  );
/** For a field with its own label. */
const fill = (label: string, text: string) =>
  fireEvent.changeText(screen.getAllByLabelText(label).at(-1)!, text);
const toggle = (name: string) =>
  fireEvent.press(screen.getByRole("switch", { name }));
const see = (text: string | RegExp) =>
  expect(screen.getAllByText(text).length).toBeGreaterThan(0);
const pressTimes = async (count: number, name: string) => {
  for (let i = 0; i < count; i += 1) await press(name);
};

const current = () => useMatchStore.getState().current!;
const innings = () => current().state.innings.at(-1)!;
const score = () => `${innings().runs}/${innings().wickets}`;

const openers = async (striker: string, nonStriker: string, bowler: string) => {
  await type("Striker name", striker);
  await type("Non-striker name", nonStriker);
  await type("Bowler name", bowler);
  await press("Start Innings");
};

/** Opens the scoring screen on a new match with the openers in. */
const startScoring = async (rules: Partial<MatchRules> = {}) => {
  const {
    teams,
    toss,
    rules: all,
  } = makeMatch({ oversPerInnings: 2, ...rules });
  await act(async () => {
    useMatchStore.getState().startMatch({ teams, toss, rules: all });
  });
  await renderRouter("./src/app", { initialUrl: "/scoring" });
  await openers("Sam", "Noor", "Bo");
};

test("a whole match, from setup to result and back to the list", async () => {
  await renderRouter("./src/app", { initialUrl: "/" });
  see(/No matches yet/);
  await press("New Match");
  await press("Start Match");
  see("Enter both team names.");
  await fill("Team A", "Alpha");
  await fill("Team B", "Beta");
  await type("Overs", "1");
  await press("Start Match");
  expect(screen).toHavePathname("/scoring");

  await openers("Sam", "Sam", "Bo");
  see("Sam is already batting.");
  await openers("Sam", "Noor", "Bo");
  await press("4 runs");
  await press("1 run");
  await pressTimes(4, "0 runs");
  expect(score()).toBe("5/0");

  see("Innings Break");
  see("Beta need 6 to win from 1 over");
  await press("Undo Last Action");
  await press("0 runs");
  await openers("Bo", "Bea", "Noor");
  await press("6 runs");
  see("Beta won by 10 wickets");

  await press("View Scorecard");
  see("Alpha won the toss and chose to bat");
  await fireEvent.press(screen.getByRole("tab", { name: /^Alpha/ }));
  await press("Show Ball by Ball");
  see("Ball by Ball");
  await press("Back");
  await press("Back to Matches");
  see("Beta won by 10 wickets");
  await press("Delete Alpha vs Beta");
  see(/No matches yet/);
});

test("an unfinished match continues from the list", async () => {
  await startScoring();
  await press("2 runs");
  await act(async () => useMatchStore.getState().closeMatch());
  await renderRouter("./src/app", { initialUrl: "/" });
  see("In progress");
  see("A won the toss and chose to bat");
  await press("Continue Scoring");
  expect(screen).toHavePathname("/scoring");
  expect(score()).toBe("2/0");
  await press("1 run");
  expect(score()).toBe("3/0");
});

test("the extras buttons", async () => {
  await startScoring();
  await press("Wide");
  await press("Wide 4");
  expect(innings().extras.wides).toBe(5);
  await press("No ball");
  await press("No Ball 6");
  expect(innings().batters[0].sixes).toBe(1);
  see("Free hit");
  await press("No ball");
  await press("Leg byes");
  await press("No Ball 2");
  expect(innings().extras).toMatchObject({ noBalls: 2, legByes: 2 });
  await press("Bye");
  await press("Bye 1");
  await press("Leg bye");
  await press("Leg Bye 4");
  expect(innings().extras).toMatchObject({ byes: 1, legByes: 6 });
  await pressTimes(5, "Undo");
  expect(score()).toBe("0/0");
});

test("wickets of each kind, with the next batter and bowler", async () => {
  await startScoring();
  await press("Wicket");
  await press("Record Wicket");
  expect(screen).toHavePathname("/scoring");
  see("Next Batter");
  await type("New batter name", "sam");
  await press("Send In");
  see("Sam is already out.");
  await type("New batter name", "Xi");
  await press("Send In");

  await press("Wicket");
  await press("Caught");
  await press("Record Wicket");
  see("Choose who took the catch.");
  await press("Bo (bowler)");
  await press("Record Wicket");
  await type("New batter name", "Yas");
  await press("Send In");

  await press("Wicket");
  await press("Run out");
  await press("Noor");
  await press("1");
  await toggle("Batters had crossed");
  await type("New fielder name", "Fin");
  await press("Record Wicket");
  await type("New batter name", "Zed");
  await press("Send In");

  await press("Wicket");
  await press("Wide");
  await press("Stumped");
  await type("New fielder name", "Kit");
  await press("Record Wicket");
  await type("New batter name", "Ada");
  await press("Send In");
  expect(score()).toBe("2/4");

  await pressTimes(3, "0 runs");
  see("Next Bowler");
  expect(screen.queryByRole("button", { name: "Bowl Bo" })).toBeNull();
  await press("Bowl Kit");
  await press("Scorecard");
  see("b Bo");
  see("c & b Bo");
  see("run out (Fin)");
  see("st Kit b Bo");
});

test("retiring, and coming back", async () => {
  await startScoring({ playersPerSide: 3 });
  await press("Retire");
  await press("Noor");
  await press("Retire Batter");
  await type("New batter name", "Xi");
  await press("Send In");
  await press("Wicket");
  await press("Record Wicket");
  await press("Noor (retired hurt)");
  await press("Send In");
  expect(innings().strikerId).toBe(innings().batters[1].player.id);
  expect(score()).toBe("0/1");
});

test("more options during an innings", async () => {
  await startScoring({ oversPerInnings: 5 });
  await press("More options");
  await press("To B");
  await press("More options");
  await type("New number of overs", "9");
  await press("Reduce Overs");
  see("Enter fewer than 5 overs.");
  await type("New number of overs", "3");
  await press("Reduce Overs");
  expect(current().state.oversPerInnings).toBe(3);

  await press("Detailed Ball");
  // The first 4 is runs ran, and the second is the boundary.
  await fireEvent.press(screen.getAllByRole("button", { name: "4" })[0]);
  await press("Record 4 runs");
  expect(innings().batters[0]).toMatchObject({ runs: 4, fours: 0 });

  await press("More options");
  await press("Change Bowler Mid-over");
  await type("New bowler name", "Cy");
  await press("Add & Bowl");
  expect(screen).toHavePathname("/scoring");
  see("Cy");

  await press("More options");
  await press("Non-striker Run Out by Bowler");
  await type("New batter name", "Tim");
  await press("Timed Out");
  expect(score()).toBe("4/2");
  await type("New batter name", "Xi");
  await press("Send In");
  await press("Swap strike");

  await press("More options");
  await press("Declare Innings");
  see("Innings Break");
  see("B need 5 to win from 3 overs");
  await openers("Bo", "Bea", "Sam");
  expect(innings().runs).toBe(5); // the penalty won it before a ball
  expect(resultText(current().state)).toBe("B won by 10 wickets");
});

test("a tie, a Super Over and ending early", async () => {
  await startScoring({ oversPerInnings: 1, playersPerSide: 2 });
  await pressTimes(6, "0 runs");
  // Team A has both its names, so its bowler is picked from the list.
  await type("Striker name", "Bo");
  await type("Non-striker name", "Bea");
  await press("Sam");
  await press("Start Innings");
  await pressTimes(6, "0 runs");
  see("Scores Level");
  await press("Super Over");
  see("Super Over");
  // The first "Bo" is under Striker. Picking it leaves only Bea below.
  await fireEvent.press(screen.getAllByRole("button", { name: "Bo" })[0]);
  await press("Bea");
  await press("Noor");
  await press("Start Innings");
  await press("2 runs");
  await press("More options");
  expect(screen.queryByText("No Result")).toBeNull();
  await press("End Match Early");
  await type("Reason, such as rain", "Bad light");
  await press("No Result");
  see("No result");
  see("Bad light");
  await press("Undo Last Action");
  await press("1 run");
  expect(score()).toBe("3/0");
});

test("last man stands", async () => {
  await startScoring({ playersPerSide: 2, lastManStands: true });
  await press("Wicket");
  await press("Record Wicket");
  expect(innings().battingAlone).toBe(true);
  await press("1 run");
  await press("Swap strike");
  see("Only one batter is left.");
  await press("Wicket");
  await press("Record Wicket");
  see("Innings Break");
});

test("home leads with the latest unfinished match and what it needs", async () => {
  await startScoring({ oversPerInnings: 1 });
  await press("4 runs");
  await pressTimes(5, "0 runs");
  await openers("Bo", "Bea", "Noor");
  await press("2 runs");
  await renderRouter("./src/app", { initialUrl: "/" });
  see("B need 3 from 5 balls");
  see("Also in Progress");
  await press("Continue Scoring");
  await press("4 runs");
  await press("Back to Matches");
  see("Completed Matches");
  expect(
    screen.getAllByRole("button", { name: /^A vs B, B won by 10 wickets/ })
      .length,
  ).toBeGreaterThan(0);
});

test("the coin picks the toss winner, unless someone else does", async () => {
  const random = jest.spyOn(Math, "random").mockReturnValue(0.9);
  await renderRouter("./src/app", { initialUrl: "/new-match" });
  await fill("Team A", "Alpha");
  await fill("Team B", "Beta");
  see("Alpha will bat first.");
  await press("Flip the coin");
  see("The coin is in the air...");
  await act(async () => jest.advanceTimersByTime(700));
  see("Beta will bat first.");
  await press("Alpha");
  see("Alpha will bat first.");
  random.mockRestore();
});

test("wide and no-ball details show only while they count", async () => {
  await renderRouter("./src/app", { initialUrl: "/match-rules" });
  await fireEvent.changeText(screen.getAllByLabelText("Runs awarded")[1], "");
  await toggle("Count wides");
  expect(screen.getAllByLabelText("Runs awarded")).toHaveLength(1);
  await toggle("Count wides");
  expect(screen.getAllByLabelText("Runs awarded")[1].props.value).toBe("1");
});

test("a stepper stays within its limits and can go back to empty", async () => {
  await renderRouter("./src/app", { initialUrl: "/match-rules" });
  const limit = () =>
    screen.getByLabelText("Most overs for one bowler").props.value;
  await press("Most overs for one bowler, one fewer");
  expect(limit()).toBe("");
  await press("Most overs for one bowler, one more");
  await press("Most overs for one bowler, one more");
  expect(limit()).toBe("2");
  await press("Most overs for one bowler, one fewer");
  await press("Most overs for one bowler, one fewer");
  expect(limit()).toBe("");
  for (let i = 0; i < 6; i += 1) await press("Players a side, one more");
  expect(screen.getByLabelText("Players a side").props.value).toBe("15");
  await press("Use Standard Rules");
});

test("match rules are checked, used and remembered", async () => {
  await renderRouter("./src/app", { initialUrl: "/new-match" });
  await press("Match Rules");
  await type("No limit", "0");
  await press("Save Rules");
  see("Overs per bowler must be at least 1.");
  await type("No limit", "2");
  await toggle("Free hit");
  await press("Save Rules");
  await fill("Team A", "One");
  await fill("Team B", "Two");
  await type("Overs", "10");
  await press("Start Match");
  expect(current().state.match.rules).toMatchObject({
    freeHitAfterNoBall: false,
    maxOversPerBowler: 2,
    oversPerInnings: 10,
    wide: { enabled: true, penaltyRuns: 1, countsAsBall: false },
  });
  // As the next start of the app would find them.
  expect(recallRules()).toMatchObject({ freeHit: false, oversPerBowler: "2" });

  await renderRouter("./src/app", { initialUrl: "/match-rules" });
  await press("Use Standard Rules");
  expect(recallRules()).toEqual(STANDARD_RULES);
  expect(screen.queryByText("Use Standard Rules")).toBeNull();
});

test.each(["{", "[]", '{"players":"0"}', '{"freeHit":"yes"}'])(
  "saved rules that make no sense are ignored: %s",
  (saved) => {
    mockKeyValues.set("matchRules", saved);
    expect(recallRules()).toEqual(STANDARD_RULES);
    mockKeyValues.delete("matchRules");
  },
);

test("home always has a card on the ground, even with only completed matches", async () => {
  await startScoring();
  await press("More options");
  await press("End Match Early");
  await press("No Result");
  await act(async () => {
    const repository = getMatchRepository();
    repository
      .list()
      .filter(({ summary }) => !summary.finished)
      .forEach(({ match }) => repository.remove(match.id));
  });
  await renderRouter("./src/app", { initialUrl: "/" });
  see("No match in progress");
  see("Completed Matches");
});

test("the appearance is the phone's until one is picked, and is remembered", async () => {
  await renderRouter("./src/app", { initialUrl: "/settings" });
  await press("Dark");
  expect(mockKeyValues.get("appearance")).toBe("dark");
  const { result } = await renderHook(() => useTheme());
  expect(result.current).toBe("dark");
  await act(async () => usePreferences.getState().setAppearance("system"));
  expect(result.current).toBe("light");
});

test("the screen stays on while scoring, unless that is switched off", async () => {
  mockKeepAwake.mockClear();
  await startScoring();
  expect(mockKeepAwake).toHaveBeenCalled();
  await act(async () => usePreferences.getState().setKeepAwake(false));
  mockKeepAwake.mockClear();
  await press("1 run");
  expect(mockKeepAwake).not.toHaveBeenCalled();
  await act(async () => usePreferences.getState().setKeepAwake(true));
});

test.each([
  "/scoring",
  "/wicket",
  "/retire-batsman",
  "/match-options",
  "/detailed-ball",
  "/replace-bowler",
  "/scorecard",
  "/no-such-page",
])("%s goes home when no match is open", async (initialUrl) => {
  await act(async () => useMatchStore.getState().closeMatch());
  await renderRouter("./src/app", { initialUrl });
  expect(screen).toHavePathname("/");
});

test("the printed scorecard escapes names", async () => {
  await startScoring();
  await press("Wicket");
  await press("Record Wicket");
  await type("New batter name", "<b>Al & Co</b>");
  await press("Send In");
  const html = scorecardHtml(current().state);
  expect(html).toContain("&lt;b&gt;Al &amp; Co&lt;/b&gt;");
  expect(html).not.toContain("<b>Al");
  expect(html).toContain("b Bo");
  expect(html).not.toMatch(/undefined|null|NaN/);
});

test("a crash offers a way back, and the match is still there", async () => {
  await startScoring();
  await press("2 runs");
  jest.spyOn(console, "error").mockImplementation(() => {});
  const { state, events } = current();
  const broken = { ...state, innings: [{ ...state.innings[0], overs: [] }] };
  await act(async () =>
    useMatchStore.setState({ current: { events, state: broken } }),
  );
  see("Something went wrong");
  await press("Back to Matches");
  see("ScoreHigh");
  await press("Continue Scoring");
  expect(score()).toBe("2/0");
});

test("screen readers get sentences, not bare numbers", async () => {
  await startScoring();
  await press("4 runs");
  screen.getByLabelText("4 for 0 after 0.1 overs");
  screen.getByLabelText("Sam, on strike, 4 runs from 1 ball");
  screen.getByLabelText("Bo, 0 wickets for 4 runs in 0.1 overs");
});

test("cancelling a confirmation changes nothing", async () => {
  await startScoring();
  await press("More options");
  await pressOnly("Declare Innings");
  see("Declare?");
  await pressOnly("Cancel");
  expect(screen.queryByText("Declare?")).toBeNull();
  expect(current().events).toHaveLength(1);
});

test("scoring keys vibrate unless that is switched off, which is remembered", async () => {
  await startScoring();
  const pressIn = async () =>
    fireEvent(screen.getByRole("button", { name: "1 run" }), "pressIn");
  mockTap.mockClear();
  await pressIn();
  expect(mockTap).toHaveBeenCalledTimes(1);

  await renderRouter("./src/app", { initialUrl: "/settings" });
  await toggle("Vibrate when pressed");
  expect(mockKeyValues.get("vibration")).toBe("off");

  await renderRouter("./src/app", { initialUrl: "/scoring" });
  await pressIn();
  expect(mockTap).toHaveBeenCalledTimes(1);
  usePreferences.getState().setVibration(true);
});

test("the live screen shows the over, the partnership and the chase", async () => {
  await startScoring({ oversPerInnings: 2 });
  await press("4 runs");
  await press("Wide");
  await press("Wide 0");
  await press("1 run");
  see("1st over: 6 runs");
  see("Partnership 6 (2 balls)");
  await pressTimes(4, "0 runs");
  await type("New bowler name", "Cy");
  await press("Add & Start Over");
  see("2nd over: 0 runs");
  see("Before: 6");
  await press("0 runs");
  // A dot ball is a dot, as in a scorebook.
  see("•");
  await pressTimes(5, "0 runs");

  see("Sam");
  see("5* (8)");
  see("Cy");
  see("0/0 (1.0)");
  await openers("Bo", "Bea", "Noor");
  await press("2 runs");
  see("2nd innings");
  see("Need 5 from 11 balls");
  see("Target 7");
});

test("a wicket shows who is out, and rare dismissals are one tap away", async () => {
  await startScoring();
  await press("4 runs");
  await press("Wicket");
  expect(
    screen.queryByRole("button", { name: "Hit the ball twice" }),
  ).toBeNull();
  await press("More Ways Out");
  await press("Hit the ball twice");
  await press("Record Wicket");
  see("hit the ball twice");
  await type("New batter name", "Xi");
  await press("Send In");

  await press("Retire");
  await press("Xi");
  await press("Retire Batter");
  see("Next Batter");
  expect(screen.queryByText("hit the ball twice")).toBeNull();
});

test("a double tap opens a screen once", async () => {
  await startScoring();
  const wicket = screen.getByRole("button", { name: "Wicket" });
  await act(async () => {
    wicket.props.onClick();
    wicket.props.onClick();
  });
  expect(screen).toHavePathname("/wicket");
  await press("Back");
  expect(screen).toHavePathname("/scoring");
});

test("screen readers hear what each ball was", async () => {
  await startScoring();
  await press("4 runs");
  await press("Wide");
  await press("Wide 4");
  await press("Bye");
  await press("Bye 2");
  // The scoring key and the ball.
  expect(screen.getAllByLabelText("4 runs")).toHaveLength(2);
  screen.getByLabelText("wide, 5 runs");
  screen.getByLabelText("bye, 2 runs");
});

test("closing the print window isn't an error, but a failure is", async () => {
  jest.spyOn(console, "error").mockImplementation(() => {});
  await startScoring();
  await press("Scorecard");
  mockPrint.mockRejectedValueOnce({ code: "ERR_PRINT_INCOMPLETE" });
  await press("Print or save as PDF");
  expect(useDialog.getState().dialog).toBeNull();
  mockPrint.mockRejectedValueOnce(new Error("no printer"));
  await press("Print or save as PDF");
  see("Couldn't open printing");
  await press("Close");
});

test("the charts follow the innings and the over that is picked", async () => {
  await startScoring({ oversPerInnings: 2 });
  await press("4 runs");
  await pressTimes(5, "0 runs");
  await type("New bowler name", "Cy");
  await press(/Start Over|Start Bowling|Next Over/);

  await act(async () => router.navigate("/scorecard"));
  await press("Charts");
  const read = (label: string) =>
    screen.getByLabelText(label).props.accessibilityValue.text;
  // The second over has a bowler but no ball yet.
  expect(read("Runs per over")).toBe("Over 1, 4 runs");
  expect(read("Run progress")).toMatch(/^Over 1, .* 4\/0$/);

  await act(async () => router.back());
  await press("1 run");
  await act(async () => router.navigate("/scorecard"));
  await press("Charts");
  see("Runs per Over");
  see("Run Progress"); // nothing to compare with yet
  see("Sam & Noor");

  const chart = screen.getByLabelText("Runs per over");
  expect(read("Runs per over")).toBe("Over 2, 1 run");
  await fireEvent(chart, "accessibilityAction", {
    nativeEvent: { actionName: "decrement" },
  });
  expect(read("Runs per over")).toBe("Over 1, 4 runs");

  await press("Scorecard");
  see("Partnership");
});

describe("sharing live", () => {
  const requests: { method: string; url: string; key: string; body: any }[] = [];
  let online = true;
  beforeEach(() => {
    requests.length = 0;
    online = true;
    globalThis.fetch = jest.fn(async (url: string, init: RequestInit) => {
      if (!online) throw new TypeError("Network request failed");
      const body = init.body ? JSON.parse(init.body as string) : null;
      const { Authorization: key } = init.headers as Record<string, string>;
      requests.push({ method: init.method!, url, key, body });
      const text = JSON.stringify({ revision: body?.revision ?? 0 });
      return { ok: true, status: body ? 200 : 204, text: async () => text };
    }) as unknown as typeof fetch;
  });
  /** Lets the requests under way finish. */
  const settle = () => act(async () => jest.advanceTimersByTimeAsync(0));

  test("a match is shared, followed, and taken down again", async () => {
    await startScoring();
    await press("4 runs");
    await settle();
    expect(requests).toEqual([]); // nothing leaves the phone before it is shared

    await press("More options");
    await press("Share Live");
    expect(screen).toHavePathname("/share-live");
    await press("Share Live");
    await settle();
    see("Live. The page follows every ball.");
    expect(requests.map(({ method }) => method)).toEqual(["PUT", "POST"]);
    expect(requests[1].body.events).toHaveLength(2);

    // The sizes and letters that the server accepts.
    const [, shareId] = requests[0].url.match(/matches\/([\w-]{22})$/)!;
    expect(requests[0].key).toMatch(/^Bearer [\w-]{43}$/);

    await press("Copy Link");
    expect(mockCopy).toHaveBeenCalledWith(`https://server.test/v1/matches/${shareId}`);
    see("Link Copied");

    await press("Back");
    await press("Back");
    see("Live");
    online = false;
    await press("1 run");
    await settle();
    see("Waiting for internet");
    expect(score()).toBe("5/0");
    online = true;
    await press("Undo");
    await settle();
    see("Live");
    expect(requests.at(-1)!.body).toMatchObject({ after: { sequence: 2 }, events: [] });

    await press(/^Live\. Open/);
    await press("Stop Sharing");
    await settle();
    see("Let People Follow");
    expect(requests.at(-1)!.method).toBe("DELETE");
    expect(mockSecrets.size).toBe(0);
  });

  test("deleting a shared match warns about its page and removes it", async () => {
    await startScoring();
    const { id } = current().state.match;
    await act(async () => void useSharing.getState().share(id));
    await settle();
    await press("Back to matches");
    // The match in progress comes first.
    await fireEvent.press(screen.getAllByRole("button", { name: /^Delete/ })[0]);
    expect(useDialog.getState().dialog!.message).toMatch(/live page will be removed/);
    await pressOnly("Delete");
    await settle();
    expect(requests.at(-1)!.method).toBe("DELETE");
    expect(useSharing.getState().byMatch[id]).toBeUndefined();
  });

  test("a phone that can't keep the key says so, and scoring goes on", async () => {
    await startScoring();
    const failing = jest.spyOn(mockSecrets, "set").mockImplementation(() => {
      throw new Error("locked");
    });
    const logged = jest.spyOn(console, "error").mockImplementation(() => {});
    await act(async () => router.navigate("/share-live"));
    await press("Share Live");
    see("Couldn't share the match. Please try again.");
    failing.mockRestore();
    logged.mockRestore();
    await press("Back");
    await press("1 run");
    expect(score()).toBe("1/0");
  });
});
