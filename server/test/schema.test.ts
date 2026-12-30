import type { MatchEvent } from "@scorehigh/engine";
import { bat, caught, makeMatch, start } from "@scorehigh/engine/testing";
import { describe, expect, test } from "vitest";
import type { z } from "zod";
import saved from "../../packages/engine/src/__tests__/fixtures/savedMatchV1.json" with { type: "json" };
import { shareBody, uploadBody, type SharedEvent } from "../src/validation/requests";

const upload = (event: unknown) =>
  uploadBody.safeParse({
    revision: 1,
    after: null,
    events: [{ id: "e1", recordedAt: "2026-01-01T00:00:00.000Z", event }],
  });

// Doesn't compile if the server would turn away something the engine allows.
type Accepted = z.output<typeof uploadBody>["events"][number]["event"];
export const everyEvent = (event: MatchEvent): Accepted => event;

test("a match with every kind of event is accepted unchanged", () => {
  const { match, events } = saved as { match: unknown; events: MatchEvent[] };
  expect(shareBody.parse({ match })).toEqual({ match });
  for (const event of events) {
    const { success, data } = upload(event);
    expect(success).toBe(true);
    expect((data!.events[0] as SharedEvent).event).toEqual(event);
  }
});

describe("turned away", () => {
  const wicketOffNoBall = { ...caught(), kind: "noBall" };
  test.each([
    ["an unknown event", { type: "tea" }],
    ["an extra field", { ...bat(1), note: "x" }],
    ["a six in byes", { ...bat(0, 6), runsFrom: "bye" }],
    ["caught off a no-ball", wicketOffNoBall],
    ["negative runs", bat(-1)],
    ["half a run", bat(0.5)],
    ["a very long name", start("x".repeat(41))],
    ["an id with markup", start("<b>")],
    ["no event", null],
  ])("%s", (_name, event) => {
    expect(upload(event).success).toBe(false);
  });
});

test("characters the database can't store are repaired", () => {
  const match = makeMatch();
  match.teams.teamA.name = "A\0b\ud83d";
  expect(shareBody.parse({ match }).match.teams.teamA.name).toBe("Ab\ufffd");
});
