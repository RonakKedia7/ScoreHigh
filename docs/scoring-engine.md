# How the scoring engine works

The engine is a small TypeScript package that takes a match's setup and its events, and returns everything about the match. This page explains the code. The [scoring rules](scoring-rules.md) say what the right answer is.

```ts
import { replay, resultText } from "@scorehigh/engine";

const state = replay(match, events);
state.innings[0].runs; // 142
resultText(state); // "Falcons won by 12 runs", or null while it is being played
```

It has no dependencies and doesn't read the clock, the network or a database. The same events always give the same state.

## The three things it works with

| | What it is | Where |
| --- | --- | --- |
| **Match** | The setup: teams, toss and rules. Fixed at the start | [`match.ts`](../packages/engine/src/match.ts) |
| **Event** | One thing the scorer did | [`events.ts`](../packages/engine/src/events.ts) |
| **State** | Everything worked out so far. Never stored | [`state.ts`](../packages/engine/src/state.ts) |

There are 13 kinds of event:

| When | Events |
| --- | --- |
| Playing | `inningsStarted`, `delivery`, `batterIn`, `overStarted` |
| Something unusual | `bowlerReplaced`, `batterRetired`, `dismissedBetweenBalls`, `penaltyAwarded`, `strikeCorrected` |
| Ending or changing | `inningsClosed`, `oversReduced`, `tieDecided`, `matchEndedEarly` |

The types make many mistakes impossible to write down. A wide has no field for runs off the bat, and a batter who is bowled can't have runs on the same ball.

## What happens to a ball

```mermaid
flowchart TD
  event["Delivery event"] --> step{"Is a ball<br/>expected now?"}
  step -- no --> refuse["ScoringError with a<br/>reason for the scorer"]
  step -- yes --> valid{"Allowed by the<br/>match's rules?"}
  valid -- no --> refuse
  valid -- yes --> outcome["scoreDelivery<br/>runs, extras, does it count,<br/>did the batters change ends"]
  outcome --> apply["Add to the innings, batter,<br/>bowler, over and partnership"]
  apply --> wicket["Wicket, if there is one"]
  wicket --> strike["Who faces next"]
  strike --> next["nextStep<br/>ball, new batter, new over,<br/>new innings or result"]
```

1. **[`delivery.ts`](../packages/engine/src/delivery.ts)** looks at the ball alone. It answers: how many runs, to whom, does it count in the over, did the batters change ends? If a side is chasing, it also cuts the ball off at the winning run.
2. **[`applyEvent.ts`](../packages/engine/src/applyEvent.ts)** applies that answer to the match: the total, the batter, the bowler, the partnership, the wicket and the strike.
3. **[`progress.ts`](../packages/engine/src/progress.ts)** says what comes next.

### An example

12 needed to win. The bowler oversteps, and the batter hits it for four:

| Question | Answer |
| --- | --- |
| Runs | 1 for the no-ball + 4 off the bat = 5 |
| Batter | 4 runs, 1 ball faced, 1 four |
| Bowler | 5 runs, and no ball counted |
| Extras | 1 no-ball |
| Over | Still the same number of balls to come |
| Strike | The same batter, as nobody ran |
| Next ball | A free hit |
| Needed | 7 |

## What comes next

`nextStep(state)` is the most useful function in the engine. It returns one of six answers:

```mermaid
stateDiagram-v2
  [*] --> startInnings
  startInnings --> ball
  ball --> ball
  ball --> newBatter: wicket
  newBatter --> ball
  ball --> newOver: six balls counted
  newBatter --> newOver: wicket on the last ball
  newOver --> ball
  ball --> startInnings: innings over
  ball --> decideTie: scores level
  decideTie --> startInnings: Super Over
  decideTie --> finished: tie accepted
  ball --> finished: won
  finished --> [*]
```

The scoring screen shows whatever this says, so no screen decides for itself whether an over or an innings has ended. The diagram leaves out the rarer ways, such as a match ended early.

None of this is stored in the state. It is worked out each time, which is why a penalty given after the match can reopen a result, as the Laws allow.

## Refusing an event

An event that isn't allowed throws a `ScoringError`, with a message written for the scorer, such as "Dev has already bowled in this over." The app calls `tryEvent`, which returns that reason instead of throwing. [`eligibility.ts`](../packages/engine/src/eligibility.ts) has the questions about who may bat and bowl, and the app uses the same ones to grey out names.

The server replays every upload and gets the same refusal, so a changed app can't put an impossible match on a live page.

## From state to screen

| File | Gives |
| --- | --- |
| [`scorecard.ts`](../packages/engine/src/scorecard.ts) | The scorecard's rows, dismissals such as `c Noor b Dev`, rates and the result |
| [`charts.ts`](../packages/engine/src/charts.ts) | Runs per over, the total as it grew, and partnerships |
| [`display/`](../packages/engine/src/display/) | Wording and shapes that the app, the PDF and the live page share |
| [`testing/`](../packages/engine/src/testing/) | Short ways to write matches in tests, and random whole matches |

## Changing it

1. Change the [scoring rules](scoring-rules.md) first, with a source, and add a worked example.
2. Add the test, see it fail, then change the code.
3. Never change what an existing event means: phones have matches saved with it. Add an optional field or a new event.
4. For a new kind of event, the server doesn't compile until [`eventSchema.ts`](../server/src/validation/eventSchema.ts) accepts it. Put the server and the live page online before an app that sends it.

`bun run check` in `packages/engine/` runs the type-check, lint and tests.
