# ScoreHigh app

Expo SDK 58, React Native 0.88, Expo Router, Zustand and NativeWind. How it fits in with the server and the live page is in [Architecture](../docs/architecture.md), and building an APK to share is in [Putting it online](../docs/deployment.md#4-android-app).

## Setup

You need [Bun](https://bun.sh) and Node.js 22.13+, 24.3+ or 26+.

```bash
bun install
bun run start
```

Scan the QR code with an up-to-date [Expo Go](https://expo.dev/go). If the phone shows "Something went wrong", it usually can't reach your computer: put both on the same Wi-Fi and turn off any VPN, or run `bun run start:tunnel`, which works from any network after `bunx expo login`.

Bun is the only package manager for this project; commit the main folder's `bun.lock` and no other lockfile. Add Expo and React Native packages with `bunx expo install <package>` so versions match the SDK.

## Live scoring

Start the server with `bun run server` and the live page with `bun run web`, both in the main folder, beside the app. While developing, the app looks for them on the same computer, on ports 3000 and 3001, so the phone has to be on the same Wi-Fi. To use the ones that are online, or with a tunnel, copy `.env.example` to `.env.local`, fill in both addresses and restart:

```
EXPO_PUBLIC_SERVER_URL=https://your-server.example.com
EXPO_PUBLIC_WEB_URL=https://your-page.example.com
```

A release build needs both. Without them, the app doesn't offer sharing.

Sharing is in two parts. `src/storage` notes every change to a shared match in the same transaction as the change. `src/sharing/uploader.ts` then sends what the server is missing, and tries again after a failure. Scoring never waits for it. The rules both sides follow are in the [server's README](../server/README.md#how-syncing-stays-right), and `server/test/phoneSync.test.ts` runs the two together.

## Checks

| Command | What it does |
| --- | --- |
| `bun run check` | Runs the three checks below |
| `bun run typecheck` | TypeScript |
| `bun run lint` | ESLint |
| `bun run test` | Jest: storage and screen rendering. Needs Node 22.13 or later for its built-in SQLite |
| `bunx expo-doctor` | Dependency and config health |

GitHub Actions runs these on every pull request and on `main`, and also bundles the app for both platforms. On `main`, or when started from the Actions tab, it builds an Android test APK you can download from the run.

## Layout

| Path | Contents |
| --- | --- |
| `src/app` | Screens and routes. `scoring.tsx` shows whatever the engine says comes next, so screens never decide match state |
| `src/components` | `ui` for shared pieces, then `home`, `setup`, `scoring`, `scorecard` and `charts` |
| `src/hooks` | Recording actions and reading the open match |
| `src/stores` | `useMatchStore` saves every action before showing it. `useMatchSetup` holds the new-match form and remembers the rules. `usePreferences` holds the settings. `useSharing` holds which matches are live and how that is going |
| `src/storage` | Saved matches in SQLite, and what has been shared. To change the tables, add a migration in `migrations.ts` and never edit an old one |
| `src/sharing` | Sends shared matches to the server |
| `@scorehigh/engine` | The scoring engine, in [`packages/engine`](../packages/engine/). Import from it, `/display` for shared wording and `/testing` in tests |
| `src/utils` | Building deliveries, matching player names, printed scorecard |
