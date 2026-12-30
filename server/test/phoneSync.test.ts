import { createServer } from "@/sharing/server";
import { createUploader } from "@/sharing/uploader";
import { createMatchRepository } from "@/storage/matchRepository";
import { migrate as migratePhone } from "@/storage/migrations";
import { createShareRepository } from "@/storage/shareRepository";
import { openTestDatabase } from "@/storage/testing";
import {
  replay,
  summarise,
  type Match,
  type MatchEvent,
  type RecordedEvent,
} from "@scorehigh/engine";
import {
  bowled, dot, four, makeMatch, playRandomMatch, seeded, start,
} from "@scorehigh/engine/testing";
import { randomBytes, randomUUID } from "node:crypto";
import type pg from "pg";
import {
  afterAll, afterEach, beforeAll, beforeEach, describe, expect, inject, test, vi,
} from "vitest";
import { migrate } from "../src/database/migrations";
import { connect } from "../src/database/pool";
import { serve } from "./serve";

// The app's own storage and uploader, on real SQLite, against this server on
// real PostgreSQL. Only the connection between them is made to misbehave.

let pool: pg.Pool;
let app: Awaited<ReturnType<typeof serve>>;

beforeAll(async () => {
  pool = connect(inject("databaseUrl"));
  await migrate(pool);
  app = await serve({ pool, limits: { share: 1e6, upload: 1e6, read: 1e6 } });
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

type Connection =
  | "good"
  /** Nothing gets through. */
  | "none"
  /** The server gets the request, but the phone never hears back. */
  | "lostReply"
  /** The phone gives up, and the request reaches the server much later. */
  | "late"
  /** Public Wi-Fi that answers everything with its own sign-in page. */
  | "signInPage"
  | "serverDown";

const realFetch = globalThis.fetch;
let connection: Connection | (() => Connection);
let requests: string[];
let delayed: (() => Promise<unknown>)[];

beforeEach(() => {
  connection = "good";
  requests = [];
  delayed = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const now = typeof connection === "function" ? connection() : connection;
    requests.push(init.method!);
    const send = () => realFetch(url, { ...init, signal: undefined });
    switch (now) {
      case "good":
        return send();
      case "none":
        throw new TypeError("Network request failed");
      case "lostReply":
        await send();
        throw new TypeError("Network request failed");
      case "late":
        delayed.push(send);
        throw new TypeError("Network request failed");
      case "signInPage":
        return new Response("<html>Sign in</html>");
      case "serverDown":
        return new Response("Bad gateway", { status: 502 });
    }
  });
});
afterEach(() => {
  phones.splice(0).forEach((phone) => phone.turnOff());
  vi.unstubAllGlobals();
});

const phones: { turnOff: () => void }[] = [];

const createPhone = (match: Match = { ...makeMatch(), id: randomUUID() }) => {
  const { db, close } = openTestDatabase(":memory:");
  migratePhone(db);
  const matches = createMatchRepository(db);
  const shares = createShareRepository(db);
  const keys = new Map<string, string>();
  const openApp = () =>
    createUploader({
      shares,
      keys: {
        get: (shareId) => keys.get(shareId) ?? null,
        remove: (shareId) => void keys.delete(shareId),
      },
      server: createServer(app.address),
      onChange: () => {},
    });
  let uploader = openApp();
  let events: RecordedEvent[] = [];
  const stateOf = () => replay(match, events.map(({ event }) => event));
  matches.create(match, summarise(stateOf()));

  const phone = {
    match, matches, shares, keys, db,
    events: () => events,
    record: (event: MatchEvent) => {
      const recorded = {
        id: randomUUID(),
        matchId: match.id,
        sequence: events.length + 1,
        recordedAt: new Date().toISOString(),
        event,
      };
      events = [...events, recorded];
      matches.append(recorded, summarise(stateOf()));
    },
    undo: () => {
      const last = events.at(-1)!;
      events = events.slice(0, -1);
      matches.removeLast(last, summarise(stateOf()), "");
    },
    share: () => {
      const shareId = randomBytes(16).toString("base64url");
      keys.set(shareId, randomBytes(32).toString("base64url"));
      shares.create(shareId, match.id);
      return shareId;
    },
    sync: () => uploader.run(),
    wake: () => uploader.wake(),
    status: () => {
      const share = shares.list().find(({ stopped }) => !stopped);
      return share && uploader.statusOf(share);
    },
    /** Memory gone, storage kept. */
    forceClose: () => {
      uploader.stop();
      uploader = openApp();
    },
    turnOff: () => {
      uploader.stop();
      close();
    },
  };
  phones.push(phone);
  return phone;
};
type Phone = ReturnType<typeof createPhone>;

const onServer = (shareId: string) => app.request(`/v1/matches/${shareId}`);
const expectSame = async (phone: Phone, shareId: string) => {
  const { status, body } = await onServer(shareId);
  expect(status).toBe(200);
  expect(body.match).toEqual(phone.match);
  expect(body.events).toEqual(
    phone.events().map(({ id, recordedAt, event }) => ({ id, recordedAt, event })),
  );
};

describe("sharing", () => {
  test("a match shared halfway is sent whole, then ball by ball", async () => {
    const phone = createPhone();
    [start(), dot, four].forEach(phone.record);
    const shareId = phone.share();
    expect(phone.status()).toEqual({ type: "starting" });
    await phone.sync();
    expect(phone.status()).toEqual({ type: "live" });
    await expectSame(phone, shareId);

    phone.record(dot);
    await phone.sync();
    phone.undo();
    await phone.sync();
    await expectSame(phone, shareId);
    expect(requests).toEqual(["PUT", "POST", "POST", "POST"]);

    // Nothing new, so nothing is sent.
    await phone.wake();
    expect(requests).toHaveLength(4);
  });

  test("a match can be shared before its first ball", async () => {
    const phone = createPhone();
    const shareId = phone.share();
    await phone.sync();
    expect(phone.status()).toEqual({ type: "live" });
    await expectSame(phone, shareId);
  });

  test("balls scored while a request is under way are sent too", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    const syncing = phone.sync();
    phone.record(four);
    phone.undo();
    phone.record(dot);
    void phone.sync();
    await syncing;
    await phone.sync();
    await expectSame(phone, shareId);
  });
});

test("a ball undone while it is being sent is undone on the page too", async () => {
  const phone = createPhone();
  phone.record(start());
  const shareId = phone.share();
  await phone.sync();

  phone.record(four);
  const syncing = phone.sync();
  phone.undo();
  await syncing; // the server now has the ball, and the phone doesn't
  await phone.sync();
  await expectSame(phone, shareId);

  // Two sent, one of them undone and bowled again.
  phone.record(four);
  phone.record(four);
  const again = phone.sync();
  phone.undo();
  phone.record(dot);
  await again;
  await phone.sync();
  await expectSame(phone, shareId);
  // Each was right the first time, so nothing had to be sent whole.
  expect(requests).toEqual(["PUT", "POST", "POST", "POST", "POST", "POST"]);
});

describe("a bad connection", () => {
  test.each([
    ["none", "internet"],
    ["lostReply", "internet"],
    ["signInPage", "internet"],
    ["serverDown", "server"],
  ] as const)("%s: scoring goes on, and the page catches up", async (kind, waitingFor) => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    await phone.sync();

    connection = kind;
    phone.record(four);
    await phone.sync();
    expect(phone.status()).toEqual({ type: "waiting", for: waitingFor });
    phone.undo();
    phone.record(dot);
    phone.record(bowled);
    await phone.sync();

    connection = "good";
    await phone.sync();
    expect(phone.status()).toEqual({ type: "live" });
    await expectSame(phone, shareId);
  });

  test("it tries again by itself", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const phone = createPhone();
      connection = "none";
      phone.share();
      await phone.sync();
      expect(requests).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(2_000);
      expect(requests).toHaveLength(2);
      await vi.advanceTimersByTimeAsync(3_000);
      expect(requests).toHaveLength(2); // it waits longer each time
      await vi.advanceTimersByTimeAsync(1_000);
      expect(requests).toHaveLength(3);
    } finally {
      vi.useRealTimers();
    }
  });

  test("closing the app in the middle loses nothing", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    connection = "none";
    phone.record(four);
    await phone.sync();
    phone.forceClose();
    connection = "good";
    await phone.wake();
    await expectSame(phone, shareId);
  });

  test("with several matches, only the first finds out that it is offline", async () => {
    const phone = createPhone();
    phone.share();
    const other = { ...makeMatch(), id: "other" };
    phone.matches.create(other, summarise(replay(other, [])));
    phone.keys.set("b".repeat(22), "k".repeat(43));
    phone.shares.create("b".repeat(22), "other");
    connection = "none";
    await phone.sync();
    expect(requests).toHaveLength(1);
  });
});

describe("when the two disagree", () => {
  test("a phone restored from an old backup takes over again", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    [four, four, dot].forEach(phone.record);
    await phone.sync();
    // The backup had fewer balls, and knew of fewer uploads.
    phone.undo();
    phone.undo();
    phone.db.runSync("UPDATE shares SET revision = 2, uploaded_revision = 1, synced = 1");
    phone.record(bowled);
    await phone.sync();
    expect(phone.status()).toEqual({ type: "live" });
    await expectSame(phone, shareId);
  });

  test("different balls on the server are replaced", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    phone.record(four);
    await phone.sync();
    await pool.query("UPDATE shared_events SET id = 'x' WHERE share_id = $1 AND sequence = 2", [shareId]);
    phone.record(dot);
    await phone.sync();
    await expectSame(phone, shareId);
  });

  test("a server that lost the match gets it again", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    await phone.sync();
    await pool.query("DELETE FROM shared_matches WHERE share_id = $1", [shareId]);
    phone.record(four);
    await phone.sync();
    await expectSame(phone, shareId);
  });

  test("without its key it pauses, and doesn't keep asking", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    await phone.sync();
    phone.keys.set(shareId, "w".repeat(43));
    phone.record(four);
    await phone.sync();
    expect(phone.status()).toEqual({
      type: "paused",
      reason: "This phone didn't share that match.",
    });
    const { length } = requests;
    await phone.sync();
    expect(requests).toHaveLength(length);

    phone.keys.delete(shareId);
    phone.record(four);
    await phone.sync();
    expect(phone.status()).toMatchObject({ type: "paused" });
    expect(requests).toHaveLength(length);
  });
});

describe("stopping", () => {
  test("offline, the page goes once there is a connection", async () => {
    const phone = createPhone();
    phone.record(start());
    const shareId = phone.share();
    await phone.sync();
    connection = "none";
    phone.shares.stop(phone.match.id);
    await phone.sync();
    expect(phone.status()).toBeUndefined();
    expect((await onServer(shareId)).status).toBe(200);

    phone.forceClose();
    connection = "good";
    await phone.wake();
    expect((await onServer(shareId)).status).toBe(410);
    expect(phone.shares.list()).toEqual([]);
    expect(phone.keys.size).toBe(0);
  });

  test("deleting the match removes its page, and leaves others alone", async () => {
    const phone = createPhone();
    const other = createPhone();
    const [shareId, otherId] = [phone.share(), other.share()];
    await phone.sync();
    await other.sync();
    phone.matches.remove(phone.match.id);
    await phone.sync();
    expect((await onServer(shareId)).status).toBe(410);
    expect((await onServer(otherId)).status).toBe(200);
  });

  test("the match can be shared again, on a new link", async () => {
    const phone = createPhone();
    phone.record(start());
    const first = phone.share();
    await phone.sync();
    phone.shares.stop(phone.match.id);
    const second = phone.share();
    await phone.sync();
    expect((await onServer(first)).status).toBe(410);
    await expectSame(phone, second);
  });

  test("stopping before anything was sent leaves nothing behind", async () => {
    const phone = createPhone();
    const shareId = phone.share();
    phone.shares.stop(phone.match.id);
    await phone.sync();
    expect((await onServer(shareId)).status).toBe(404);
    expect(phone.shares.list()).toEqual([]);
  });
});

test("whole matches over a terrible connection end the same on both sides", async () => {
  for (let seed = 1; seed <= 25; seed += 1) {
    const { match, events } = playRandomMatch(seed);
    const chance = seeded(seed + 500);
    const phone = createPhone({ ...match, id: randomUUID() });
    connection = () => {
      const luck = chance();
      if (luck < 0.55) return "good";
      if (luck < 0.65) return "none";
      if (luck < 0.8) return "lostReply";
      return luck < 0.95 ? "late" : "serverDown";
    };
    const sharedFrom = Math.floor(chance() * events.length);
    let shareId = "";
    let syncing = Promise.resolve();
    while (phone.events().length < events.length || !shareId) {
      if (!shareId && phone.events().length >= sharedFrom) shareId = phone.share();
      if (phone.events().length > 0 && chance() < 0.15) phone.undo();
      else if (phone.events().length < events.length) {
        phone.record(events[phone.events().length]);
      }
      syncing = phone.sync();
      if (chance() < 0.6) await syncing; // otherwise the scorer is quicker
      if (chance() < 0.03) {
        await syncing;
        phone.forceClose();
      }
      if (chance() < 0.2) await delayed.shift()?.();
    }
    await syncing;

    connection = "good";
    await phone.sync();
    // What was held up arrives after everything else.
    for (const send of delayed.splice(0)) await send();
    expect(phone.status()).toEqual({ type: "live" });
    await expectSame(phone, shareId);
  }
}, 60_000);
