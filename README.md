<img src="client/assets/brand/icon.svg" width="96" alt="">

# ScoreHigh

A cricket scoring app for Android and iOS, built with Expo and React Native. It scores limited-overs matches ball by ball and works without an internet connection.

- Every ball is saved on the phone before the new score is shown, so a match survives a crash or a flat battery.
- Undo goes back as far as you like, even after the result.
- Players are named as play goes on. There is no team sheet to fill in first.
- Follows the MCC Laws, with settings for free hits, last man stands, bowler limits, wides and no-balls.
- Super Overs, declarations, penalty runs, reduced overs and early endings.
- Share a match live. Anyone with the link follows it in a browser, ball by ball. It needs no account, scoring goes on without internet, and missed balls are sent later.
- Scorecard on screen and as a PDF.
- Charts for runs per over, both innings compared, and partnerships.
- Light and dark themes that follow the phone.

## Where things are

| | |
| --- | --- |
| [`client/`](client/) | The app. Its [README](client/README.md) covers setup, checks and code layout |
| [`packages/engine/`](packages/engine/) | The scoring engine, shared by the app, the server and the live page |
| [`server/`](server/) | Holds shared matches for live scoring. Its [README](server/README.md) covers running it, the requests and putting it online |
| [`web/`](web/) | The page where people follow a shared match, in Next.js. Its [README](web/README.md) explains how a score gets there |
| [`docs/scoring-rules.md`](docs/scoring-rules.md) | How every ball is scored, with sources and worked examples |
| [`docs/design-system.md`](docs/design-system.md) | Colours, type, shared components and the rules for using them |
| [`docs/release.md`](docs/release.md) | How to test and publish a release |

## Getting started

You need [Bun](https://bun.sh) and Node.js 22.13+, 24.3+ or 26+. In the main folder:

| Command | What it does |
| --- | --- |
| `bun install` | Installs everything |
| `bun run app` | Starts the app for Expo Go |
| `bun run server` | Starts the live scoring server |
| `bun run web` | Starts the live page |
| `bun run check` | Runs every check |

## How it works

A match is an ordered list of events: a ball, a new batter, a new bowler. The [scoring engine](packages/engine/src/) replays that list to work out every score, figure and result. Nothing is stored twice, so figures can't disagree, and undo just removes the last event. The screens ask the engine what comes next and show that.
