# ScoreHigh scoring rules

This is the specification for the scoring engine. If the code and this document disagree, one of them is a bug.

Each rule has a source:

- **Law n**: [MCC Laws of Cricket](https://www.lords.org/mcc/the-laws-of-cricket), 2017 Code 4th Edition (2026).
- **ICC**: ICC Women's T20 World Cup 2026 Playing Conditions. Used where the Laws say nothing, such as Super Overs.
- **Convention**: normal scorebook practice that neither document defines.
- **App**: our own decision.

## 1. Format and settings

Limited-overs matches with one innings per side and 2 to 15 players per side.

| Setting | Default | Source of default |
| --- | --- | --- |
| Players per side | 11 | Law 1.1 |
| Wide: runs, and whether it counts as a ball | 1 run, does not count | Law 22.6, 22.8 |
| No-ball: runs, and whether it counts as a ball | 1 run, does not count | Law 21.14, 21.16 |
| Wides and no-balls can be switched off | Both on | App |
| Free hit after a no-ball | **On** | ICC 21.19. Not in the Laws, but normal in limited-overs cricket |
| Last man stands | Off | Not in the Laws |
| Maximum overs per bowler | No limit | Not in the Laws |

Settings are fixed once the match starts.

**Players** are entered as play goes on. The app stops a side from using more names than the players-per-side setting. Substitute fielders are the exception: they can take catches but don't use up a place (Law 24.1).

## 2. Runs

| Delivery | Runs go to | Charged to bowler | Counts in over | Ball faced |
| --- | --- | --- | --- | --- |
| Off the bat | Batter | Yes | Yes | Yes |
| Bye, leg bye | Extras | No | Yes | Yes |
| Wide | **All** as wides, including runs the batters ran and boundaries (22.7) | All | No | No |
| No-ball, hit | 1 no-ball extra, the rest to the batter (21.15) | All | No | Yes |
| No-ball, not hit | 1 no-ball extra, the rest as byes or leg byes (21.15) | Only the penalty | No | Yes |

- The Laws don't define balls faced, or that byes and leg byes aren't charged to the bowler. Both are convention.
- If a setting makes wides count as a ball, a wide still isn't a ball faced (App).
- **Fours and sixes** in a batter's figures are boundaries only. An all-run 4 is not a four, and neither are 4 overthrows (Convention).
- **Overthrows to the boundary:** runs completed, plus the run in progress if the batters had crossed, plus 4 (19.8.1).
- **Short runs** aren't scored (18.4.1), but the batters still changed ends. For a deliberate short run (18.5), record no runs and award the penalty separately.
- **Must be bowled again:** some umpire rulings, such as illegal fielding, mean a fair ball doesn't count in the over (17.3.2.5).

## 3. Who faces the next ball

1. **Normal boundary:** batters return to their original ends (18.11.2.1).
2. **Otherwise:** they have swapped if the number of runs they ran is odd. This includes short runs and runs before an overthrow.
3. **Bowled, caught, LBW, stumped, hit wicket, hit the ball twice:** the not-out batter returns to their original end, even if they crossed (18.11.1). The new batter faces.
4. **Run out or obstructing the field:** count completed runs, and add one if they had crossed on the unfinished run. If the total is odd, the not-out batter has changed ends (18.12.1). The new batter takes the other end.
5. **Obstruction that prevents a catch:** the fielding captain chooses who faces (18.13.1).
6. **End of the over:** strike changes after all of the above.

The scorer can correct the strike at any time, for umpire decisions the app can't work out.

## 4. Wickets

| Dismissal | Fair ball | No-ball (21.17) | Wide (22.9) | Bowler credited | Runs counted (18.8) |
| --- | --- | --- | --- | --- | --- |
| Bowled, caught, LBW | Yes | No | No | Yes | None |
| Stumped | Yes | No | Yes | Yes | None |
| Hit wicket | Yes | No | Yes | Yes | None |
| Run out | Yes | Yes | Yes | No (38.6) | Completed runs |
| Obstructing the field | Yes | Yes | Yes | No (37.6) | Completed runs, or none if it prevented a catch |
| Hit the ball twice | Yes | Yes | No | No (34.5) | None |
| Timed out | No ball bowled | | | No (40.2) | None |

The penalty for a wide or no-ball always stands, even when a wicket falls (18.8).

- A non-striker can be run out before the ball is bowled. No ball is counted (38.3.2).
- **Free hit (on by default):** the ball after a no-ball is a free hit. Only no-ball dismissals are possible, even if it is called wide. If it is itself a wide or no-ball, the next ball is also a free hit (ICC 21.19).

### Retirement (Law 25.4)

| | Counts as a wicket | Can return |
| --- | --- | --- |
| Retired hurt (illness, injury, unavoidable) | No. Shown as "retired, not out" | Yes |
| Retired out (any other reason) | Yes (Convention) | Only if the opposing captain agrees |

A batter returns only when a wicket falls or another batter retires (25.4.4). If a "retired out" batter returns, that wicket is removed.

## 5. Overs and bowlers

- An over is 6 balls that count (17.1, 17.3).
- Nobody may bowl two overs in a row, or parts of two overs in a row (17.6).
- A bowler must finish the over unless injured or suspended. The replacement must not have bowled any of the previous over, and neither bowler may bowl the next one (17.7, 17.8).
- With a bowler limit, part of an over counts as a full over towards it, for both bowlers (ICC 13.9.3).
- If injuries and the bowler limit leave nobody allowed to bowl, the limit is lifted first, then the other restrictions, so play can go on (App).
- **Maiden:** one bowler bowls the whole over and concedes no runs. Byes and leg byes don't spoil it; wides and no-balls do (Convention).

## 6. Penalty runs (Law 41.17)

Penalties are 5 runs. They count as penalty extras, not against a bowler. No ball is counted and the batters don't change ends.

- **To the batting side:** added to the current innings.
- **To the fielding side:** added to their last completed innings. If they haven't batted, their innings starts with those 5 runs.

A penalty can still be recorded after the result and can change it (41.17.2).

## 7. End of an innings

An innings ends at the first of these:

- All out: one fewer wicket than players, or every player with last man stands.
- All overs bowled.
- The target is reached (second innings).
- No batter is available, for example because of injury (13.3.2). The scorer confirms this.
- The captain declares. Only the side batting first can do this (15.1). The other side still gets all its overs, and needs one more run than the declared score.

With **last man stands**, the last batter bats alone, always faces, and can score any number of runs. If the only others left have retired and can't return, the scorer confirms that no batter is available and the last batter carries on alone (App).

## 8. Result

- **Batting second wins** by the wickets left: "won by 4 wickets" (16.7). With last man stands, the count includes the last batter.
- **Batting first wins** by runs (16.7).
- **Equal scores** is a tie (16.5.1).
- If a 5-run penalty after the second innings is complete gives that side the lead, it wins "by penalty runs" (16.7).
- **Conceded or awarded:** a side that gives up or refuses to play loses, whatever the score (16.3.1). The result reads "Match conceded" or "Match awarded" (16.7).
- **Rain or another stoppage:** see section 9.

**The match stops the moment the target is reached (16.6.1):**

- Runs that are ran count only up to the winning run.
- A boundary counts in full if the batters hadn't already run enough (16.6.3).
- If the wide or no-ball penalty wins the match, nothing else from that ball counts.
- A wicket after the winning run doesn't count.

### Super Over (ICC Appendix F)

After a tie, the scorer chooses a Super Over or accepts the tie, which is the result under the Laws.

- One over per side. Two wickets end the innings.
- The side that batted second in the match bats first.
- Most runs wins, whatever the wickets lost.
- If tied, play another. The side that batted second in the last Super Over bats first.
- A batter dismissed in an earlier Super Over can't bat again. The bowler of the previous Super Over can't bowl the next.
- If those limits leave a small side with fewer than three batters or no bowler, they are lifted for that side (App).
- Super Over runs and wickets aren't added to match figures (Convention).

## 9. Rain and stoppages

| Choice | When | What happens |
| --- | --- | --- |
| Play again with the same overs | Any time | Nothing to record |
| Play again with fewer overs | Until the first innings ends | Both sides get the new number of overs. It can't be fewer than the first side has started |
| Play can't restart | Any time | No result |

Overs can't be cut after the first innings, because a fair target would need a method such as DLS, which the app doesn't have.

A maximum number of overs per bowler shrinks in proportion, rounded up (App).

## 10. Dismissal text

| Dismissal | Text |
| --- | --- |
| Bowled | `b Bowler` |
| Caught | `c Fielder b Bowler`, `c & b Bowler`, `c sub (Fielder) b Bowler` |
| LBW | `lbw b Bowler` |
| Stumped | `st Keeper b Bowler` |
| Hit wicket | `hit wicket b Bowler` |
| Run out | `run out (Fielder)`, `run out (Fielder/Fielder)` |
| Others | `obstructing the field`, `hit the ball twice`, `timed out`, `retired out`, `retired not out` |

## 11. Worked examples

These are automated tests in [`workedExamples.test.ts`](../packages/engine/src/__tests__/workedExamples.test.ts). S is on strike, N is the other batter, B bowls, X is the new batter. "S 4 (1)" means 4 runs off 1 ball. Settings are the defaults unless stated.

| # | What happens | Score change | Figures | Faces next |
| --- | --- | --- | --- | --- |
| 1 | Wide goes to the boundary | +5 | 5 wides, S 0 (0), B concedes 5 | S |
| 2 | Wide, batters run 1 | +2 | 2 wides, B concedes 2 | N |
| 3 | No-ball hit for 4 | +5 | 1 no-ball, S 4 (1), B concedes 5 | S |
| 4 | No-ball, 2 leg byes ran | +3 | 1 no-ball, 2 leg byes, S 0 (1), B concedes 1 | S |
| 5 | 1 run, then overthrow to the boundary | +5 | S 5 (1), no four credited | N |
| 6 | Batters run 4 | +4 | S 4 (1), no four credited | S |
| 7 | Batters run 3, one called short | +2 | S 2 (1) | N |
| 8 | S caught after the batters cross | 0, wicket | Wicket to B | X |
| 9 | S run out on the second run, not crossed | +1, wicket | S 1 (1), no wicket to B | N |
| 10 | As 9, but crossed | +1, wicket | S 1 (1) | X |
| 11 | N run out on the first run, crossed | 0, wicket | N out, S 0 (1) | X |
| 12 | S stumped off a wide | +1, wicket | 1 wide, S 0 (0), wicket to B, no ball counted | X |
| 13 | S run out on the first run off a no-ball, not crossed | +1, wicket | 1 no-ball, S 0 (1), no wicket to B | X |
| 14 | Last ball of the over, 1 run | +1 | S 1 (1) | S |
| 15 | S retires hurt at 10/0 | Stays 10/0 | S "retired not out" | X |
| 16 | 5 penalty runs to the batting side | +5 | 5 penalties, B unchanged, no ball | S |
| 17 | First innings: 5 penalty runs to the fielding side | 0 | Their innings starts at 5/0 | S |
| 18 | Second innings: 5 penalty runs to the fielding side | 0 | Target goes up by 5 | S |
| 19 | 1 needed, batters run 2 | +1 | S gets 1, match over | – |
| 20 | 1 needed, S hits a boundary 4 | +4 | S gets 4, match over | – |
| 21 | 1 needed, no-ball hit for 6 | +1 | 1 no-ball, S gets 0, match over | – |
| 22 | A no-ball, then a wide | +2 | The next ball is still a free hit | S |
| 23 | Over of 5 dots and 1 leg bye | +1 | Maiden to B | S |
| 24 | B injured after 3 dots, C bowls 3 dots | 0 | No maiden; B and C can't bowl the next over | N |

Endings, all in a 20-over match with 11 players:

| # | What happens | Result |
| --- | --- | --- |
| 25 | A declares at 150/4 after 15 overs | B needs 151 in 20 overs |
| 26 | Rain cuts the match to 12 overs while A is 60/2 after 8 | A bats to 12 overs, and B gets 12 overs |
| 27 | B is chasing when play stops for good | No result |
| 28 | B gives up while chasing | A won, match conceded |

## 12. How scoring is stored

The match is stored as an ordered list of events, defined in [`events.ts`](../packages/engine/src/events.ts). Scores, figures, strike and results are always calculated from that list.

One event is one scorer action. A wicket and the choice of the next batter are two events, so a wicket is saved before anyone picks who comes in. Undo removes the last event.

Each event is saved to the phone before the new score is shown. The match list keeps a copy of the headline score, written in the same transaction as the event. Opening a match always recalculates it from the events.

Repeating the same action within 0.3 seconds is treated as an accidental double tap and ignored (App).

## 13. Not supported

- Multi-day matches and matches over 50 overs
- DLS or any other revised target
- Runners for injured batters as named players. Record the runs and wickets as normal
- Overs where the umpire miscounts the balls (Law 17.5)
- Boundaries worth something other than 4 or 6
