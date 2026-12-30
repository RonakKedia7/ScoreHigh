<img src="client/assets/brand/icon.svg" width="96" alt="">

# ScoreHigh

A cricket scoring app for Android and iOS, built with Expo and React Native. It scores limited-overs matches ball by ball and works without an internet connection.

- Every ball is saved on the phone before the new score is shown, so a match survives a crash or a flat battery.
- Undo goes back as far as you like, even after the result.
- Players are named as play goes on. There is no team sheet to fill in first.
- Follows the MCC Laws, with settings for free hits, last man stands, bowler limits, wides and no-balls.
- Super Overs, declarations, penalty runs, reduced overs and early endings.
- Scorecard on screen and as a PDF.
- Charts for runs per over, both innings compared, and partnerships.
- Light and dark themes that follow the phone.

## Where things are

| | |
| --- | --- |
| [`client/`](client/) | The app. Its [README](client/README.md) covers setup, checks and code layout |
| [`docs/scoring-rules.md`](docs/scoring-rules.md) | How every ball is scored, with sources and worked examples |
| [`docs/design-system.md`](docs/design-system.md) | Colours, type, shared components and the rules for using them |
| [`docs/release.md`](docs/release.md) | How to test and publish a release |

## How it works

A match is an ordered list of events: a ball, a new batter, a new bowler. The [scoring engine](client/src/domain/) replays that list to work out every score, figure and result. Nothing is stored twice, so figures can't disagree, and undo just removes the last event. The screens ask the engine what comes next and show that.
