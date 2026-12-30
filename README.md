<img src="client/assets/brand/icon.svg" width="96" alt="">

# ScoreHigh

[![CI](https://github.com/RonakKedia7/ScoreHigh/actions/workflows/ci.yml/badge.svg)](https://github.com/RonakKedia7/ScoreHigh/actions/workflows/ci.yml)

A cricket scoring app that works without internet, with a live page that anyone can follow in a browser.

The app, the server and the live page share one scoring engine. A match is a list of events, and every score is worked out from it, so undo, syncing and live updates can't make the figures disagree.

## Try it

- **[Watch the demo match](https://scorehigh-steel.vercel.app/demo)** in your browser. It replays the end of a close chase.
- **[Get the Android app](https://expo.dev/accounts/ronakkedia7/projects/scorehigh/builds/3bdfefd6-7d4c-4455-b3c3-1b80347a7ecb)** as an APK. Android asks you to allow installs from your browser. To share a match, open More Options while scoring.

The live server is on a free plan and sleeps when nobody uses it, so the first shared match can take a minute to appear.

| Live, ball by ball | Charts | Scorecard, dark |
| --- | --- | --- |
| <img src="docs/images/demo.gif" width="260" alt="The live page during the last overs of a chase"> | <img src="docs/images/charts.png" width="260" alt="Runs per over, and both innings compared"> | <img src="docs/images/scorecard-dark.png" width="260" alt="Batting and bowling figures in the dark theme"> |

On a laptop, the score stays in view beside the scorecard:

<img src="docs/images/laptop.png" width="800" alt="The live page on a laptop, with a cricket ground behind it">

## What it does

**Scoring**
- Every ball is saved on the phone before the new score is shown, so a match survives a crash or a flat battery.
- Undo goes back as far as you like, even after the result.
- Players are named as play goes on. There is no team sheet to fill in first.
- Follows the MCC Laws, with settings for free hits, last man stands, bowler limits, wides and no-balls.
- Super Overs, declarations, penalty runs, reduced overs and early endings.

**Following**
- One tap gives a match its own link. Nobody needs an account or the app.
- Balls and undos reach viewers in about 150 ms ([how it was measured](docs/architecture.md#measured)).
- Scoring goes on without internet, and missed balls are sent later.

**Afterwards**
- A full scorecard, on screen and as a PDF.
- Charts for runs per over, both innings compared, and partnerships.

## How it works

```mermaid
flowchart LR
  app["App<br/>React Native + SQLite"] -- "balls and undos<br/>over HTTP" --> server["Server<br/>Express + PostgreSQL"]
  server -- "changes<br/>over Socket.IO" --> page["Live page<br/>Next.js"]
  engine(["Scoring engine<br/>TypeScript"]) -.-> app
  engine -.-> server
  engine -.-> page
```

- **The phone is in charge.** It checks and saves each ball itself, then sends a copy when it can.
- **The server trusts nothing.** It replays every upload with the same engine before it saves and passes it on.
- **Repeated, late and lost requests are harmless.** Each upload says which event it follows and which revision it is, so a ball can't be added twice and an undone one can't come back.
- **A viewer who misses a change knows it**, and loads the match again.

[Architecture](docs/architecture.md) has the details, the reasons and the limits.

## Built with

| | |
| --- | --- |
| App | React Native, Expo, Zustand, NativeWind, SQLite |
| Live page | Next.js, React, Tailwind CSS |
| Server | Node.js, Express, Socket.IO, PostgreSQL, Zod |
| Everywhere | TypeScript, Bun workspaces, Vitest and Jest, GitHub Actions |
| Hosting | Render, Neon, Vercel, Expo |

## Run it yourself

You need [Bun](https://bun.sh) 1.3 and Node.js 24.15+ or 26+. In the main folder:

```
bun install
bun run server
bun run web
bun run app
```

Run the last three in a terminal each. The server brings its own database, so there is nothing else to install. Scan the app's QR code with [Expo Go](https://expo.dev/go), with the phone on the same Wi-Fi.

`bun run check` runs every type-check, lint and test.

## Documentation

| | |
| --- | --- |
| [Architecture](docs/architecture.md) | How the parts fit together, how syncing survives bad signal, and why it is built this way |
| [How the scoring engine works](docs/scoring-engine.md) | From one tap to a scorecard, in code |
| [Scoring rules](docs/scoring-rules.md) | How every ball is scored, with sources and worked examples |
| [Putting it online](docs/deployment.md) | Render, Vercel and Expo, step by step |
| [Releasing](docs/release.md) | What to check on a phone before sharing a build |
| [Design system](docs/design-system.md) | Colours, type, shared components and the rules for using them |

Each part has a README of its own: [app](client/README.md), [engine](packages/engine/README.md), [server](server/README.md) and [live page](web/README.md).
