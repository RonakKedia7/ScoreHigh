import { summarise, type MatchEvent, type RecordedEvent } from "@scorehigh/engine";
import { dot, four, makeMatch, play, start } from "@scorehigh/engine/testing";
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { migrate, type Database } from "../database";
import { createMatchRepository } from "../matchRepository";
import { openTestDatabase } from "../testing";

jest.mock("expo-sqlite", () => ({ openDatabaseSync: jest.fn() }));

let folder: string;
let db: Database;
let close: () => void;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "scorehigh-"));
  ({ db, close } = openTestDatabase(join(folder, "test.db")));
  db.execSync("PRAGMA foreign_keys = ON");
  migrate(db);
});
afterEach(() => {
  close();
  rmSync(folder, { recursive: true });
});

const match = makeMatch();
const summaryOf = (events: MatchEvent[]) => summarise(play(events));
const recorded = (sequence: number, event: MatchEvent): RecordedEvent => ({
  id: `e${sequence}`,
  matchId: match.id,
  sequence,
  recordedAt: `2026-01-01T00:00:0${sequence}.000Z`,
  event,
});

const savedMatch = () => {
  const repository = createMatchRepository(db);
  repository.create(match, summaryOf([]));
  repository.append(recorded(1, start()), summaryOf([start()]));
  repository.append(recorded(2, four), summaryOf([start(), four]));
  return repository;
};

test("a match loads exactly as it was saved", () => {
  expect(savedMatch().load(match.id)).toEqual({
    match,
    events: [recorded(1, start()), recorded(2, four)],
  });
  expect(savedMatch).toThrow(); // the same match can't be created twice
});

test("a sequence number or event can't be saved twice", () => {
  const repository = savedMatch();
  const summary = summaryOf([start(), dot]);
  expect(() => repository.append({ ...recorded(2, dot), id: "new" }, summary)).toThrow();
  expect(() => repository.append({ ...recorded(3, dot), id: "e2" }, summary)).toThrow();
  expect(repository.load(match.id)!.events).toHaveLength(2);
  expect(repository.list()[0].summary.innings[0].runs).toBe(4);
});

test("a save that fails halfway leaves nothing behind", () => {
  const repository = savedMatch();
  db.execSync(`CREATE TRIGGER fail BEFORE UPDATE ON matches
    BEGIN SELECT RAISE(ABORT, 'disk full'); END`);
  expect(() => repository.append(recorded(3, dot), summaryOf([start(), four, dot]))).toThrow("disk full");
  expect(() => repository.removeLast(recorded(2, four), summaryOf([start()]), "")).toThrow("disk full");
  expect(repository.load(match.id)!.events).toHaveLength(2);
});

test("only the latest event can be removed", () => {
  const repository = savedMatch();
  expect(() => repository.removeLast(recorded(1, start()), summaryOf([]), "")).toThrow("latest");
  repository.removeLast(recorded(2, four), summaryOf([start()]), "2026-01-02");
  expect(repository.load(match.id)!.events).toEqual([recorded(1, start())]);
});

test("a gap in the events is reported, not hidden", () => {
  const repository = savedMatch();
  db.runSync("DELETE FROM events WHERE sequence = 1");
  expect(() => repository.load(match.id)).toThrow("Event 1 of this match is missing");
});

test("the list shows the latest match first, and deleting removes its events", () => {
  const repository = savedMatch();
  repository.create({ ...match, id: "m2", createdAt: "2026-02-01" }, summaryOf([]));
  expect(repository.list().map((item) => item.match.id)).toEqual(["m2", "m1"]);
  expect(repository.list()[1].summary).toEqual({
    finished: false,
    result: null,
    innings: [{ round: 0, teamName: "A", runs: 4, wickets: 0, overs: "0.1" }],
  });
  repository.remove(match.id);
  expect(repository.load(match.id)).toBeNull();
  expect(db.getAllSync("SELECT * FROM events")).toEqual([]);
});

test("migrating again changes nothing, and a newer database is refused", () => {
  const repository = savedMatch();
  migrate(db);
  expect(repository.list()).toHaveLength(1);
  db.execSync("PRAGMA user_version = 99");
  expect(() => migrate(db)).toThrow("newer version");
});
