# Scoring engine

Pure TypeScript with no dependencies, used by the app and the server. It calculates a whole match by replaying its events. The rules are in [scoring rules](../../docs/scoring-rules.md).

| Import | Contents |
| --- | --- |
| `@scorehigh/engine` | Events, rules, replaying, scorecards and the figures for charts |
| `@scorehigh/engine/display` | Wording and chart scales that every screen shares |
| `@scorehigh/engine/testing` | Short ways to write matches, and random whole matches. For tests only |

`bun run check` runs the type-check and tests.
