import type { MatchEvent } from "@/domain";
import type { useMatchStore } from "../useMatchStore";
import {
  bat, batterIn, bowled, dot, four, makeMatch, over, start, superOver, times,
} from "@/domain/testing/builders";
import { openTestDatabase } from "@/storage/testing";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

let mockPath: string;
const mockOpened: { close: () => void }[] = [];
jest.mock("expo-sqlite", () => ({
  openDatabaseSync: () => {
    const { openTestDatabase: open } = jest.requireActual<{
      openTestDatabase: typeof openTestDatabase;
    }>("@/storage/testing");
    const opened = open(mockPath);
    mockOpened.push(opened);
    return opened.db;
  },
}));

let folder: string;
let now: number;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "scorehigh-"));
  mockPath = join(folder, "scorehigh.db");
  now = Date.parse("2026-01-01");
  // Each look at the clock is a second later, unless a test says otherwise.
  jest.spyOn(Date, "now").mockImplementation(() => (now += 1000));
});
afterEach(() => {
  jest.restoreAllMocks();
  mockOpened.splice(0).forEach(({ close }) => close());
  rmSync(folder, { recursive: true });
});

type Store = typeof useMatchStore;

/** A fresh copy of the app, as after a force close: memory gone, file kept. */
const launchApp = (): Store => {
  let store!: Store;
  jest.isolateModules(() => {
    store = jest.requireActual<{ useMatchStore: Store }>("../useMatchStore").useMatchStore;
  });
  return store;
};

const { teams, toss, rules } = makeMatch({ oversPerInnings: 2, playersPerSide: 3 });
const setup = { teams, toss, rules };

const startMatch = () => {
  const store = launchApp();
  expect(store.getState().startMatch(setup)).toEqual({ ok: true });
  return { store, id: store.getState().current!.state.match.id };
};

test("closing the app after any action resumes exactly", () => {
  const events: MatchEvent[] = [
    start(), four, bowled, batterIn(), ...times(4, dot), over("C"), ...times(6, dot),
    start("B", "C", "S"), four, ...times(5, dot), over("N"), bat(0), ...times(5, dot),
    superOver, start("B", "C", "S"), bowled,
  ];
  let { store, id } = startMatch();
  for (const event of events) {
    expect(store.getState().record(event)).toEqual({ ok: true });
    const before = store.getState().current;
    store = launchApp();
    expect(store.getState().current).toBeNull();
    expect(store.getState().openMatch(id)).toEqual({ ok: true });
    expect(store.getState().current).toEqual(before);
  }
  for (let left = events.length; left > 0; left -= 1) {
    expect(store.getState().undo()).toEqual({ ok: true });
  }
  expect(store.getState().undo()).toEqual({ ok: false, reason: "There is nothing to undo." });
});

test("a double tap is ignored, but the same ball later counts", () => {
  const { store } = startMatch();
  const { record, undo } = store.getState();
  record(start());
  const clock = jest.spyOn(Date, "now").mockReturnValue(now + 5000);
  expect(record(dot).ok).toBe(true);
  clock.mockReturnValue(now + 5150);
  expect(record(dot)).toEqual({ ok: false, reason: "Ignored a double tap." });
  expect(record(four).ok).toBe(true);
  clock.mockReturnValue(now + 6000);
  expect(record(four).ok).toBe(true);
  expect(store.getState().current!.events).toHaveLength(4);
  expect(undo().ok).toBe(true);
  expect(undo().ok).toBe(false);
});

test("a refused action changes nothing", () => {
  const { store } = startMatch();
  const before = store.getState().current;
  expect(store.getState().record(dot)).toEqual({ ok: false, reason: "Start the innings first." });
  expect(store.getState().current).toBe(before);
});

test("a failed save keeps the screen on what is saved, and can be retried", () => {
  const { store, id } = startMatch();
  store.getState().record(start());
  const before = store.getState().current;
  const log = jest.spyOn(console, "error").mockImplementation(() => {});

  const other = openTestDatabase(mockPath);
  other.db.execSync(`CREATE TRIGGER fail BEFORE INSERT ON events
    BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
  jest.spyOn(Date, "now").mockReturnValue(now + 5000);
  expect(store.getState().record(dot)).toMatchObject({ ok: false, reason: expect.stringContaining("Couldn't save that") });
  expect(log).toHaveBeenCalled();
  expect(store.getState().current).toBe(before);

  other.db.execSync("DROP TRIGGER fail");
  other.close();
  expect(store.getState().record(dot)).toEqual({ ok: true });
  const reopened = launchApp();
  reopened.getState().openMatch(id);
  expect(reopened.getState().current!.events).toHaveLength(2);
});

test("invalid settings and unknown matches are refused", () => {
  const store = launchApp();
  const bad = { ...setup, rules: { ...rules, oversPerInnings: 0 } };
  expect(store.getState().startMatch(bad)).toMatchObject({ ok: false, reason: expect.stringContaining("Overs") });
  expect(store.getState().openMatch("nope")).toMatchObject({ ok: false });
});
