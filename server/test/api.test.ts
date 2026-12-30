import { replay, type Match, type MatchEvent } from "@scorehigh/engine";
import {
  bat, bowled, dot, four, makeMatch, playRandomMatch, seeded, start,
} from "@scorehigh/engine/testing";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, inject, test } from "vitest";
import { buildApp } from "../src/app";
import { migrate } from "../src/database/migrations";
import { connect } from "../src/database/pool";
import type { SharedEvent, Upload } from "../src/validation/requests";

// Real requests, handled by the real app, on a real PostgreSQL.

/** Starts the app on a free port. */
const serve = async (options: Parameters<typeof buildApp>[0]) => {
  const server = buildApp(options).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    request: async (path: string, init?: RequestInit) => {
      const response = await fetch(`http://localhost:${port}${path}`, init);
      const text = await response.text();
      return {
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: text ? JSON.parse(text) : null,
      };
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

let app: Awaited<ReturnType<typeof serve>>;
let pool: pg.Pool;
const NO_LIMITS = { share: 1e6, upload: 1e6, read: 1e6 };

beforeAll(async () => {
  pool = connect(inject("databaseUrl"));
  await migrate(pool);
  app = await serve({ pool, limits: NO_LIMITS });
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

const random = (bytes: number) => randomBytes(bytes).toString("base64url");
let made = 0;
const recorded = (event: MatchEvent): SharedEvent => ({
  id: `e${(made += 1)}`,
  recordedAt: "2026-01-01T10:20:30.456Z",
  event,
});

/** The requests one scorer's phone makes for one match. */
const phone = (match: Match = makeMatch(), shareId = random(16), key = random(32)) => {
  const url = `/v1/matches/${shareId}`;
  const send = (
    method: "PUT" | "POST" | "GET" | "DELETE",
    path = "",
    payload?: object,
  ) =>
    app.request(url + path, {
      method,
      headers: {
        authorization: `Bearer ${key}`,
        ...(payload && { "content-type": "application/json" }),
      },
      body: payload && JSON.stringify(payload),
    });
  return {
    shareId,
    key,
    share: () => send("PUT", "", { match }),
    upload: (upload: Upload) => send("POST", "/events", upload),
    read: () => send("GET"),
    remove: () => send("DELETE"),
  };
};
const after = (events: SharedEvent[]) => {
  const last = events.at(-1);
  return last ? { sequence: events.length, id: last.id } : null;
};

/** A shared match that already has these events, at revision 1. */
const shared = async (...events: MatchEvent[]) => {
  const scorer = phone();
  const saved = events.map(recorded);
  await scorer.share();
  const { status } = await scorer.upload({ revision: 1, after: null, events: saved });
  expect(status).toBe(200);
  return { scorer, saved };
};

describe("sharing", () => {
  test("a new match can be read by anyone with the link", async () => {
    const match = makeMatch();
    const scorer = phone(match);
    expect(await scorer.share()).toMatchObject({ status: 201, body: { revision: 0 } });

    const visitor = await app.request(`/v1/matches/${scorer.shareId}`);
    expect(visitor.status).toBe(200);
    expect(visitor.body).toMatchObject({ revision: 0, match, events: [] });
    expect(visitor.headers).toMatchObject({
      "x-robots-tag": "noindex",
      "cache-control": "no-store",
    });
  });

  test("sharing again changes nothing", async () => {
    const { scorer } = await shared(start(), dot);
    expect(await scorer.share()).toMatchObject({ status: 200, body: { revision: 1 } });
    expect((await scorer.read()).body.events).toHaveLength(2);
  });

  test("two requests at once make one match", async () => {
    const scorer = phone();
    const answers = await Promise.all([scorer.share(), scorer.share()]);
    expect(answers.map(({ status }) => status).sort()).toEqual([200, 201]);
  });

  test("impossible match rules are refused in plain words", async () => {
    const { status, body } = await phone(makeMatch({ oversPerInnings: 0 })).share();
    expect(status).toBe(422);
    expect(body).toMatchObject({ code: "refused", message: expect.stringMatching(/Overs must be/) });
  });
});

describe("the key", () => {
  test("only the scorer's key changes a match", async () => {
    const { scorer, saved } = await shared(start());
    const stranger = phone(makeMatch(), scorer.shareId);
    const ball = { revision: 9, after: after(saved), events: [recorded(four)] };
    for (const answer of [
      await stranger.share(),
      await stranger.upload(ball),
      await stranger.remove(),
      await phone(makeMatch(), scorer.shareId, "short").upload(ball),
    ]) {
      expect(answer).toMatchObject({ status: 403, body: { code: "forbidden" } });
    }
    expect((await scorer.read()).body).toMatchObject({ revision: 1 });
  });

  test("it is never stored or sent back", async () => {
    const { scorer } = await shared(start());
    expect(JSON.stringify(await scorer.read())).not.toContain(scorer.key);
    const { rows } = await pool.query(
      "SELECT t::text AS row FROM shared_matches t WHERE share_id = $1",
      [scorer.shareId],
    );
    expect(rows[0].row).not.toContain(scorer.key);
    expect(rows[0].row).not.toContain(Buffer.from(scorer.key).toString("hex"));
  });
});

describe("uploading", () => {
  test("a ball is added, and undone balls are replaced", async () => {
    const { scorer, saved } = await shared(start(), dot);
    const ball = recorded(four);
    await scorer.upload({ revision: 2, after: after(saved), events: [ball] });
    expect((await scorer.read()).body).toMatchObject({
      revision: 2,
      events: [...saved, ball],
    });

    // Undo, then a different ball, in one request.
    const other = recorded(bat(1));
    await scorer.upload({ revision: 4, after: after(saved), events: [other] });
    expect((await scorer.read()).body.events).toEqual([...saved, other]);

    // Undo on its own.
    await scorer.upload({ revision: 5, after: after(saved.slice(0, 1)), events: [] });
    expect((await scorer.read()).body.events).toEqual(saved.slice(0, 1));

    // Undo everything.
    await scorer.upload({ revision: 6, after: null, events: [] });
    expect((await scorer.read()).body).toMatchObject({ revision: 6, events: [] });
  });

  test("a repeated request succeeds without adding the ball twice", async () => {
    const { scorer, saved } = await shared(start());
    const ball = { revision: 2, after: after(saved), events: [recorded(four)] };
    const answers = await Promise.all([1, 2, 3].map(() => scorer.upload(ball)));
    expect(answers.map(({ status }) => status)).toEqual([200, 200, 200]);
    expect((await scorer.read()).body.events).toHaveLength(2);
  });

  test("a late request can't bring back an undone ball", async () => {
    const { scorer, saved } = await shared(start());
    const late = { revision: 2, after: after(saved), events: [recorded(four)] };
    await scorer.upload({ revision: 3, after: after(saved), events: [] });
    expect(await scorer.upload(late)).toMatchObject({
      status: 409,
      body: { code: "stale", revision: 3 },
    });
    expect((await scorer.read()).body.events).toEqual(saved);
  });

  test("the same revision with other balls is refused", async () => {
    const { scorer } = await shared(start());
    const answer = await scorer.upload({
      revision: 1, after: null, events: [recorded(start("X"))],
    });
    expect(answer.body.code).toBe("stale");
  });

  test("events that don't join up are refused, and sending all of them repairs it", async () => {
    const { scorer, saved } = await shared(start());
    for (const last of [
      { sequence: 1, id: "other" },
      { sequence: 7, id: saved[0].id },
    ]) {
      const answer = await scorer.upload({ revision: 2, after: last, events: [recorded(dot)] });
      expect(answer).toMatchObject({ status: 409, body: { code: "outOfStep", revision: 1 } });
    }
    const all = [recorded(start("X")), recorded(dot)];
    expect((await scorer.upload({ revision: 2, after: null, events: all })).status).toBe(200);
    expect((await scorer.read()).body.events).toEqual(all);
  });

  test("the engine refuses a ball that can't happen, and nothing changes", async () => {
    const { scorer, saved } = await shared(start(), bowled);
    const answer = await scorer.upload({
      revision: 2, after: after(saved), events: [recorded(dot)],
    });
    expect(answer).toMatchObject({
      status: 422,
      body: { code: "refused", message: "Choose the next batter first." },
    });
    expect((await scorer.read()).body).toMatchObject({ revision: 1, events: saved });
  });

  test("the same event can't be sent twice", async () => {
    const { scorer, saved } = await shared(start());
    const ball = recorded(dot);
    for (const events of [[ball, ball], [{ ...ball, id: saved[0].id }]]) {
      const answer = await scorer.upload({ revision: 2, after: after(saved), events });
      expect(answer).toMatchObject({ status: 400, body: { code: "invalid" } });
    }
  });

  test("a wrong form gets an explanation", async () => {
    const { scorer } = await shared(start());
    const answer = await scorer.upload({ revision: 0 } as Upload);
    expect(answer).toMatchObject({ status: 400, body: { code: "invalid", message: expect.stringMatching(/revision/) } });
  });
});

describe("removing", () => {
  test("the names are gone, and the link says why", async () => {
    const { scorer, saved } = await shared(start("Sam"));
    expect((await scorer.remove()).status).toBe(204);
    expect((await scorer.remove()).status).toBe(204);

    const ball = { revision: 2, after: after(saved), events: [recorded(dot)] };
    for (const answer of [
      await scorer.read(),
      await scorer.share(),
      await scorer.upload(ball),
    ]) {
      expect(answer).toMatchObject({ status: 410, body: { code: "removed" } });
    }
    const { rows } = await pool.query(
      `SELECT m.match, count(e.*)::int AS events FROM shared_matches m
       LEFT JOIN shared_events e USING (share_id) WHERE share_id = $1 GROUP BY 1`,
      [scorer.shareId],
    );
    expect(rows).toEqual([{ match: null, events: 0 }]);
  });

  test("a wrong link isn't found", async () => {
    for (const url of [`/v1/matches/${random(16)}`, "/v1/matches/x", "/other"]) {
      const response = await app.request(url);
      expect(response.status).toBe(404);
      expect(response.body.code).toBe("notFound");
    }
    expect((await phone().upload({ revision: 1, after: null, events: [] })).status).toBe(404);
  });
});

test("whole matches with undo and bad connections end the same on both sides", async () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const { match, events } = playRandomMatch(seed);
    const chance = seeded(seed + 1000);
    const scorer = phone(match);
    await scorer.share();

    let onPhone: SharedEvent[] = [];
    let revision = 0;
    /** The events that the phone knows have arrived. */
    let known: SharedEvent[] = [];
    const earlier: Upload[] = [];

    const sync = async () => {
      let same = 0;
      while (same < known.length && known[same] === onPhone[same]) same += 1;
      const upload = {
        revision,
        after: after(onPhone.slice(0, same)),
        events: onPhone.slice(same),
      };
      earlier.push(upload);
      const { status } = await scorer.upload(upload);
      expect(status).toBe(200);
      return onPhone;
    };

    while (onPhone.length < events.length) {
      const undo = onPhone.length > 0 && chance() < 0.1;
      onPhone = undo
        ? onPhone.slice(0, -1)
        : [...onPhone, recorded(events[onPhone.length])];
      revision += 1;
      const luck = chance();
      if (luck < 0.5) known = await sync();
      else if (luck < 0.6) await sync(); // it arrived, but the reply was lost
      if (chance() < 0.1 && earlier.length > 1) {
        const late = earlier[Math.floor(chance() * (earlier.length - 1))];
        await scorer.upload(late); // whatever it answers, it must do no harm
      }
    }
    await sync();

    const { body } = await scorer.read();
    expect(body).toMatchObject({ revision, match, events: onPhone });
    const received = (body.events as SharedEvent[]).map(({ event }) => event);
    expect(replay(body.match, received)).toEqual(replay(match, events));
  }
}, 60_000);

test("a body that isn't JSON, or is far too big, is turned away", async () => {
  const put = (body: string) =>
    app.request(`/v1/matches/${random(16)}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body,
    });
  expect(await put("{")).toMatchObject({ status: 400, body: { code: "invalid" } });
  const big = JSON.stringify("x".repeat(3 * 1024 * 1024));
  expect(await put(big)).toMatchObject({ status: 413, body: { code: "invalid" } });
});

test("too many requests are turned away, but only from that address", async () => {
  const busy = await serve({ pool, trustProxy: true, limits: { ...NO_LIMITS, read: 2 } });
  const visit = (address: string) =>
    busy.request(`/v1/matches/${random(16)}`, {
      headers: { "x-forwarded-for": address },
    });
  await visit("10.0.0.1");
  await visit("10.0.0.1");
  const third = await visit("10.0.0.1");
  expect(third.status).toBe(429);
  expect(third.body.code).toBe("tooMany");
  expect((await visit("10.0.0.2")).status).toBe(404);
  await busy.close();
});

test("a broken database is reported without its details", async () => {
  const nowhere = connect("postgres://postgres@localhost:1/none");
  const broken = await serve({ pool: nowhere });
  const response = await broken.request(`/v1/matches/${random(16)}`);
  expect(response.status).toBe(500);
  expect(response.body).toEqual({ code: "failed", message: "Something went wrong." });
  expect((await broken.request("/health")).status).toBe(200);
  await broken.close();
  await nowhere.end();
});

test("migrating again, or twice at once, changes nothing", async () => {
  const { scorer } = await shared(start(), dot);
  await Promise.all([migrate(pool), migrate(pool)]);
  expect((await scorer.read()).body.events).toHaveLength(2);
});
