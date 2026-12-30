# ScoreHigh live page

Where people follow a match that is shared from the app, ball by ball. Next.js, React and Tailwind, with the same [scoring engine](../packages/engine/) as the app and the server.

## Run it

Run `bun install` in the repository's main folder once. Then, in the main folder:

1. `bun run server` starts the [server](../server/) on port 3000.
2. `bun run web` starts this page on port 3001.
3. `bun run app` starts the app. Share a match, and open its link on any device on the same Wi-Fi.

In `web/`, `bun run check` runs the type-check, lint and tests, and `bun run build` makes the production version, which `bun run start` runs.

| Setting | Needed | What it is |
| --- | --- | --- |
| `NEXT_PUBLIC_SERVER_URL` | Online, yes | The server's address. Without it, the page asks port 3000 on the same computer. The build writes it into the page |

## How a score gets here

1. Someone opens `/m/<link ID>`. Next.js asks the server for the match over HTTP and puts the score into the page, so it can be read before any JavaScript runs. A chat shows the team names below the link.
2. In the browser, [`followMatch.ts`](src/live/followMatch.ts) connects over Socket.IO, joins the match and loads it once more, in case a ball came in between.
3. Every ball or undo then arrives as a small change: "keep everything up to this event, then add these".
4. The engine replays the events, and every figure on the page comes from that.

**Each change says which revision it follows.** If that isn't the one the page has, something was missed, and the page loads the whole match again. The same happens after a lost connection, and when a phone wakes up.

If the server doesn't answer within 3 seconds, the page is sent without a score and the browser goes on trying. That happens while a free server wakes up.

The tests of the connection are in [`server/test/live.test.ts`](../server/test/live.test.ts), where this code runs against the real server.

## Where things are

| Folder in `src/` | What it has |
| --- | --- |
| `app/` | The routes: the front page and `m/[shareId]` |
| `live/` | Loading a match and keeping up with it |
| `components/` | The score, the over and the scorecard |
| `charts/` | The same three charts as in the app |

Colours, text sizes and corners come from the app's own Tailwind settings. See the [design system](../docs/design-system.md#live-page).

## Put it online

[Vercel](https://vercel.com) makes Next.js, and has a free plan for personal projects. Put the [server](../server/README.md#put-it-online) online first.

1. In Vercel, import this repository and set the Root Directory to `web`.
2. Add `NEXT_PUBLIC_SERVER_URL` with the server's address, then deploy.
3. Give the app both addresses, as described in its [README](../client/README.md#live-scoring).
