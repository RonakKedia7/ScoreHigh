import type { Match, MatchEvent } from "@scorehigh/engine";
import {
  dot, four, makeMatch, playRandomMatch, seeded, start,
} from "@scorehigh/engine/testing";
import { randomBytes } from "node:crypto";
import type pg from "pg";
import { io } from "socket.io-client";
import { afterAll, afterEach, beforeAll, describe, expect, inject, test, vi } from "vitest";
import {
  followMatch,
  type LiveSocket,
  type LiveView,
} from "../../web/src/live/followMatch";
import { migrate } from "../src/database/migrations";
import { connect } from "../src/database/pool";
import type { WatchReply } from "../src/live/protocol";
import type { SharedEvent } from "../src/validation/requests";
import { serve } from "./serve";

// The web page's own connection, against the real server and database.

let app: Awaited<ReturnType<typeof serve>>;
let pool: pg.Pool;
const limits = { share: 1e6, upload: 1e6, read: 1e6 };

beforeAll(async () => {
  pool = connect(inject("databaseUrl"));
  await migrate(pool);
  app = await serve({ pool, limits });
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

const random = (bytes: number) => randomBytes(bytes).toString("base64url");
const recorded = (event: MatchEvent): SharedEvent => ({
  id: random(8),
  recordedAt: new Date().toISOString(),
  event,
});

const createScorer = (match: Match = makeMatch()) => {
  const shareId = random(16);
  const key = random(32);
  let events: SharedEvent[] = [];
  let sent: SharedEvent[] = [];
  let revision = 0;
  const send = async (method: string, path: string, body?: object) => {
    const { status } = await app.request(`/v1/matches/${shareId}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: body && JSON.stringify(body),
    });
    expect(status).toBeLessThan(300);
  };
  const scorer = {
    shareId,
    match,
    events: () => events,
    revision: () => revision,
    share: () => send("PUT", "", { match }),
    stop: () => send("DELETE", ""),
    /** Sends what changed since the last upload, as the phone does. */
    upload: async () => {
      let same = 0;
      while (sent[same] && sent[same].id === events[same]?.id) same += 1;
      const last = events[same - 1];
      await send("POST", "/events", {
        revision,
        after: last ? { sequence: same, id: last.id } : null,
        events: events.slice(same),
      });
      sent = events;
    },
    record: async (...added: MatchEvent[]) => {
      events = [...events, ...added.map(recorded)];
      revision += added.length;
      await scorer.upload();
    },
    undo: async (count = 1) => {
      events = events.slice(0, -count);
      revision += count;
      await scorer.upload();
    },
  };
  return scorer;
};
type Scorer = ReturnType<typeof createScorer>;

const open: { stop: () => void }[] = [];
afterEach(() => open.splice(0).forEach(({ stop }) => stop()));

const createViewer = (shareId: string, address = app.address) => {
  const socket: LiveSocket = io(address, {
    transports: ["websocket"],
    autoConnect: false,
    reconnectionDelay: 20,
    reconnectionDelayMax: 50,
    forceNew: true,
  });
  /** How often the whole match was asked for. */
  let loads = 0;
  socket.onAnyOutgoing(() => (loads += 1));
  let view: LiveView | undefined;
  const following = followMatch(socket, shareId, (next) => (view = next));
  open.push(following);
  return {
    socket,
    view: () => view,
    loads: () => loads,
    refresh: following.refresh,
    sees: (status: LiveView["status"]) =>
      vi.waitFor(() => expect(view?.status).toBe(status), 5000),
    seesSame: (scorer: Scorer) =>
      vi.waitFor(() => {
        expect(view?.live).toMatchObject({
          match: scorer.match,
          revision: scorer.revision(),
        });
        expect(view!.live!.events).toEqual(scorer.events());
      }, 5000),
  };
};

describe("following a match", () => {
  test("shows balls and undos as they come, after loading once", async () => {
    const scorer = createScorer();
    await scorer.share();
    await scorer.record(start(), dot);
    const viewers = [createViewer(scorer.shareId), createViewer(scorer.shareId)];
    for (const viewer of viewers) await viewer.seesSame(scorer);

    await scorer.record(four);
    await scorer.undo();
    await scorer.record(dot, four);
    await scorer.undo(3);
    for (const viewer of viewers) {
      await viewer.seesSame(scorer);
      expect(viewer.loads()).toBe(1);
      expect(Date.parse(viewer.view()!.live!.updatedAt)).toBeGreaterThan(Date.now() - 60_000);
    }
  });

  test("only shows its own match", async () => {
    const [mine, other] = [createScorer(), createScorer()];
    await mine.share();
    await other.share();
    await mine.record(start());
    const viewer = createViewer(mine.shareId);
    await viewer.seesSame(mine);
    const heard = vi.fn();
    viewer.socket.onAny(heard);
    await other.record(start(), four);
    await mine.record(dot);
    await viewer.seesSame(mine);
    expect(heard).toHaveBeenCalledTimes(1);
  });

  test("a link opened before the phone was online starts by itself", async () => {
    const scorer = createScorer();
    const viewer = createViewer(scorer.shareId);
    await viewer.sees("notFound");
    await scorer.share();
    await viewer.sees("found");
    await scorer.record(start(), four);
    await viewer.seesSame(scorer);
  });

  test("the match disappears when the scorer stops sharing", async () => {
    const scorer = createScorer();
    await scorer.share();
    await scorer.record(start());
    const viewer = createViewer(scorer.shareId);
    await viewer.seesSame(scorer);
    await scorer.stop();
    await viewer.sees("removed");
    expect(viewer.view()!.live).toBeNull();

    const late = createViewer(scorer.shareId);
    await late.sees("removed");
  });

  test.each(["", "nonsense", "x".repeat(500)])("a wrong link: %j", async (id) => {
    await createViewer(id).sees("notFound");
  });
});

describe("bad connections", () => {
  test("catches up on what it missed while away", async () => {
    const scorer = createScorer();
    await scorer.share();
    await scorer.record(start(), dot);
    const viewer = createViewer(scorer.shareId);
    await viewer.seesSame(scorer);

    viewer.socket.disconnect();
    expect(viewer.view()).toMatchObject({ status: "found", connected: false });
    await scorer.record(four);
    await scorer.undo(2);
    await scorer.record(four, four);
    viewer.socket.connect();
    await viewer.seesSame(scorer);
    expect(viewer.view()!.connected).toBe(true);
  });

  test("notices a lost update and loads the match again", async () => {
    const scorer = createScorer();
    await scorer.share();
    await scorer.record(start());
    const viewer = createViewer(scorer.shareId);
    await viewer.seesSame(scorer);

    const [apply] = viewer.socket.listeners("changed");
    viewer.socket.off("changed");
    const passed = vi.fn();
    viewer.socket.once("changed", passed);
    await scorer.record(four);
    await vi.waitFor(() => expect(passed).toHaveBeenCalled());
    viewer.socket.on("changed", apply);
    expect(viewer.view()!.live!.events).toHaveLength(1);

    await scorer.record(dot);
    await viewer.seesSame(scorer);
    expect(viewer.loads()).toBe(2);
  });

  test("keeps the score while the server restarts, then goes on", async () => {
    const first = await serve({ pool, limits });
    const port = Number(new URL(first.address).port);
    const scorer = createScorer();
    await scorer.share();
    await scorer.record(start(), four);
    const viewer = createViewer(scorer.shareId, first.address);
    await viewer.seesSame(scorer);

    await first.close();
    await vi.waitFor(() => expect(viewer.view()!.connected).toBe(false), 5000);
    expect(viewer.view()!.live!.events).toHaveLength(2);
    await scorer.record(dot);
    const second = await serve({ pool, limits }, port);
    await viewer.seesSame(scorer);
    open.splice(0).forEach(({ stop }) => stop());
    await second.close();
  });

  test("whole random matches, with viewers who come and go", async () => {
    for (const seed of [1, 2, 3, 4]) {
      const chance = seeded(seed + 100);
      const { match, events } = playRandomMatch(seed);
      const scorer = createScorer(match);
      const steady = createViewer(scorer.shareId);
      const flaky = createViewer(scorer.shareId);
      await scorer.share();
      for (let at = 0; at < events.length; ) {
        const size = 1 + Math.floor(chance() * 3);
        const batch = events.slice(at, at + size);
        await scorer.record(...batch);
        if (chance() < 0.2) await scorer.undo(batch.length);
        else at += batch.length;
        if (chance() < 0.15) flaky.socket.disconnect();
        if (chance() < 0.3) flaky.socket.connect();
        if (chance() < 0.1) steady.refresh();
      }
      flaky.socket.connect();
      await steady.seesSame(scorer);
      await flaky.seesSame(scorer);
    }
  }, 40_000);
});

describe("visitors who misbehave", () => {
  const ask = (socket: LiveSocket, shareId: unknown) =>
    new Promise<WatchReply>((resolve) => {
      socket.emit("watch", shareId as string, resolve);
    });

  test("odd messages are answered or ignored, and the server goes on", async () => {
    const { socket } = createViewer(random(16));
    await vi.waitFor(() => expect(socket.connected).toBe(true));
    // @ts-expect-error No reply to call.
    socket.emit("watch", "x");
    // @ts-expect-error Not a function.
    socket.emit("watch", { a: 1 }, "x");
    expect(await ask(socket, { $ne: null })).toEqual({ ok: false, code: "notFound" });
  });

  test("asking too often is refused", async () => {
    const { socket } = createViewer(random(16));
    await vi.waitFor(() => expect(socket.connected).toBe(true));
    const answers = await Promise.all(
      Array.from({ length: 40 }, () => ask(socket, random(16))),
    );
    const codes = answers.map((answer) => !answer.ok && answer.code);
    expect(codes).toContain("tooMany");
    expect(codes.filter((code) => code === "notFound").length).toBeLessThanOrEqual(30);
  });
});
