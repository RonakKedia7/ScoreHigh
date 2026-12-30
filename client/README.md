# ScoreHigh app

Expo SDK 58, React Native 0.88, Expo Router, Zustand and NativeWind.

## Setup

You need [Bun](https://bun.sh) and Node.js 22.13+, 24.3+ or 26+.

```bash
bun install
bun run start
```

Scan the QR code with an up-to-date [Expo Go](https://expo.dev/go). If the phone shows "Something went wrong", it usually can't reach your computer: put both on the same Wi-Fi and turn off any VPN, or run `bun run start:tunnel`, which works from any network after `bunx expo login`.

Bun is the only package manager for this project; commit `bun.lock` and no other lockfile. Add Expo and React Native packages with `bunx expo install <package>` so versions match the SDK.

## Checks

| Command | What it does |
| --- | --- |
| `bun run check` | Runs the three checks below |
| `bun run typecheck` | TypeScript |
| `bun run lint` | ESLint |
| `bun run test` | Jest: scoring engine, storage and screen rendering. Needs Node 22.13 or later for its built-in SQLite |
| `bunx expo-doctor` | Dependency and config health |

GitHub Actions runs these on every pull request and on `main`, and also bundles the app for both platforms. On `main`, or when started from the Actions tab, it builds an Android test APK you can download from the run.

## Layout

| Path | Contents |
| --- | --- |
| `src/app` | Screens and routes |
| `src/components` | Scoring and scorecard UI |
| `src/stores` | Match setup and scoring state. `useMatchStore` is the new one: it saves every action before showing it |
| `src/storage` | Saved matches in SQLite. To change the tables, add a migration in `database.ts` and never edit an old one |
| `src/utils` | Scoring logic and PDF export |
| `src/types` | Shared types |
| `src/domain` | Scoring engine: pure TypeScript, no React. Import from `@/domain` only. Calculates everything by replaying match events. Screens switch to it, `src/storage` and `useMatchStore` in Phase 4. See [scoring rules](../docs/scoring-rules.md) |
