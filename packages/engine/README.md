# Scoring engine

Pure TypeScript with no dependencies, used by the app, the server and the live page. It calculates a whole match by replaying its events. [How it works](../../docs/scoring-engine.md) explains the code, and the [scoring rules](../../docs/scoring-rules.md) are what it follows.

| Import | Contents |
| --- | --- |
| `@scorehigh/engine` | Events, rules, replaying, scorecards and the figures for charts |
| `@scorehigh/engine/display` | Wording and chart scales that every screen shares |
| `@scorehigh/engine/testing` | Short ways to write matches, and random whole matches. For tests only |

`bun run check` runs the type-check, lint and tests.
