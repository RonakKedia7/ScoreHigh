import {
  currentInnings,
  inningsInPlay,
  replay,
  resultText,
  type MatchEvent,
} from "@scorehigh/engine";
import {
  bat, bowled, dot, four, makeMatch, playRandomMatch, start,
} from "@scorehigh/engine/testing";
import type { LiveMatch } from "@scorehigh/server/live";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import NotFoundPage from "../src/app/not-found";
import HomePage from "../src/app/page";
import DemoPlayer from "../src/demo/DemoPlayer";
import { createDemo } from "../src/demo/demoMatch";
import Follow from "../src/components/Follow";
import MatchPage from "../src/components/MatchPage";
import { LOADING, type LiveView } from "../src/live/followMatch";
import { freshness } from "../src/live/freshness";

// Its connection has tests of its own, with the server.
vi.mock("../src/live/useLiveMatch", () => ({
  useLiveMatch: (_: string, first: LiveView) => first,
}));

vi.stubGlobal("ResizeObserver", class {
  observe() {}
  disconnect() {}
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const live = (events: MatchEvent[], match = makeMatch()): LiveMatch => ({
  match,
  events: events.map((event, index) => ({
    id: `${index}`,
    recordedAt: "2026-01-01T10:00:00.000Z",
    event,
  })),
  revision: events.length,
  updatedAt: new Date().toISOString(),
});
const show = (events: MatchEvent[], connected = true) =>
  render(<MatchPage live={live(events)} connected={connected} />);

const follow = (status: LiveView["status"]) =>
  render(<Follow shareId="x" first={{ ...LOADING, status }} />);
const heading = () => screen.getByRole("heading").textContent;

describe("what the page says without a score", () => {
  test("the front page and a broken link", () => {
    render(<HomePage />);
    const demo = screen.getByRole("link", { name: "Watch the Demo Match" });
    expect(demo.getAttribute("href")).toBe("/demo");
    cleanup();
    render(<NotFoundPage />);
    expect(heading()).toBe("This link isn't complete");
  });

  test.each([
    ["loading", "Loading the score"],
    ["removed", "This match is no longer shared"],
    ["notFound", "No match here yet"],
  ] as const)("%s", (status, title) => {
    follow(status);
    expect(heading()).toBe(title);
  });

  test("balls it can't work out ask for a refresh", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    show([dot]);
    screen.getByText("Refresh this page");
  });
});

describe("the match", () => {
  test("shows the score, who is playing and the over, ball by ball", () => {
    const { rerender } = show([start(), four]);
    const now = () => within(screen.getByRole("region", { name: "Playing now" }));
    expect(document.title).toMatch(/^4\/0 \(0\.1\)/);
    expect(now().getAllByRole("row")).toHaveLength(5);
    screen.getByText("4 for 0 after 0.1 overs");
    screen.getByText("Live");

    rerender(<MatchPage live={live([start(), four, bat(1)])} connected />);
    screen.getByText("5 for 0 after 0.2 overs");

    // Undone again.
    rerender(<MatchPage live={live([start(), four])} connected />);
    screen.getByText("4 for 0 after 0.1 overs");
  });

  test("says when the connection or the scorer is gone", () => {
    const { rerender } = show([start()], false);
    screen.getByText("Reconnecting");
    const old = { ...live([start()]), updatedAt: new Date(Date.now() - 12.5 * 60_000).toISOString() };
    rerender(<MatchPage live={old} connected />);
    screen.getByText("Waiting for the scorer");
    screen.getByText("Updated 12 min ago");
  });

  test("before the first ball there is only the match", () => {
    show([]);
    screen.getByText("The score appears here by itself once play starts.");
  });

  test("ball by ball opens when asked for", () => {
    show([start(), four, bowled]);
    fireEvent.click(screen.getByRole("button", { name: "Show Ball by Ball" }));
    screen.getByRole("heading", { name: "Ball by Ball" });
  });

  test("the arrow keys read out another over of a chart", () => {
    const { match, events } = playRandomMatch(3);
    render(<MatchPage live={live(events, match)} connected />);
    fireEvent.click(screen.getByRole("button", { name: "Charts" }));
    const chart = screen.getAllByRole("slider")[0];
    fireEvent.keyDown(chart, { key: "Home" });
    expect(chart.getAttribute("aria-valuenow")).toBe("1");
    expect(chart.getAttribute("aria-valuetext")).toMatch(/^Over 1, /);
  });

  test("random matches show at every stage, in both views", () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const { match, events } = playRandomMatch(seed);
      const page = render(<MatchPage live={live([], match)} connected />);
      for (let at = 0; at <= events.length; at += 1) {
        // Every fifth is enough for the long middle. The end is always seen.
        if (at % 5 !== 0 && at < events.length - 3) continue;
        const part = events.slice(0, at);
        const state = replay(match, part);
        page.rerender(<MatchPage live={live(part, match)} connected />);
        if (at % 2 === 0 && state.innings.length > 0) {
          fireEvent.click(screen.getByRole("button", { name: "Charts" }));
          fireEvent.click(screen.getByRole("button", { name: "Scorecard" }));
        }
        const innings = currentInnings(state);
        const result = resultText(state);
        if (result) {
          expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(result);
        } else if (innings) {
          expect(page.container.textContent).toContain(
            `${innings.runs} for ${innings.wickets} after`,
          );
        }
        expect(screen.queryByRole("region", { name: "Playing now" }) !== null).toBe(
          inningsInPlay(state) !== null,
        );
      }
      page.unmount();
    }
  });
});

test("the server's page has the score, and leaves the time to the browser", () => {
  const first: LiveView = { ...LOADING, status: "found", live: live([start(), four]) };
  const html = renderToString(<Follow shareId="x" first={first} />);
  expect(html).toContain("4 for 0 after 0.1 overs");
  expect(html).toContain("Connecting");
  expect(html).not.toContain("Updated");
});

test("times read naturally, even with a clock that is off", () => {
  const now = Date.parse("2026-01-01T12:00:00Z");
  const text = (iso: string) => freshness(iso, now).text;
  expect(text("2026-01-01T12:01:00Z")).toBe("Updated just now");
  expect(text("2026-01-01T11:57:00Z")).toBe("Updated 3 min ago");
  expect(text("2026-01-01T09:30:00Z")).toBe("Updated 2 h ago");
  expect(text("2025-12-25T12:00:00Z")).toBe("Updated 7 days ago");
});

describe("the demo", () => {
  test("ends with a boundary off the last ball", () => {
    const { match, events } = createDemo();
    const beforeLast = replay(match, events.slice(0, -1));
    expect(beforeLast.innings[1].balls).toBe(59);
    expect(resultText(beforeLast)).toBeNull();
    expect(resultText(replay(match, events))).toBe(
      "Hill Road Strikers won by 6 wickets",
    );
  });

  test("plays to the result, starts again, and can be paused", () => {
    vi.useFakeTimers();
    const { events, from } = createDemo();
    render(<DemoPlayer />);
    const top = () => screen.getByRole("heading", { level: 1 }).textContent;
    const pass = (ms: number) => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };
    screen.getByText("Demo");
    const first = document.title;

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    pass(20_000);
    expect(document.title).toBe(first);

    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    for (let at = from; at < events.length; at += 1) pass(2_000);
    expect(top()).toBe("Hill Road Strikers won by 6 wickets");
    pass(12_000);
    expect(document.title).toBe(first);
  });
});
