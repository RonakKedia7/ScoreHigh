# Putting it online

Three parts, in this order, because each needs the address of the one before. All of it works on free plans.

| Part | Where | Address |
| --- | --- | --- |
| Server | [Render](https://render.com), with a [Neon](https://neon.com) database | https://scorehigh-nzde.onrender.com |
| Live page | [Vercel](https://vercel.com) | https://scorehigh-steel.vercel.app |
| Android app | [Expo](https://expo.dev), as an APK to download | See the [README](../README.md#try-it) |

## 1. Database

In Neon, make a project in the Singapore region, or the one nearest your server. Choose Connect and copy the connection string. Treat it as a password: it belongs in Render's settings and your own `server/.env`, never in this repository.

The server makes its tables when it starts.

## 2. Server

In Render, choose New, then Web Service, and pick the repository.

| Setting | Value |
| --- | --- |
| Language | Node |
| Root Directory | Leave empty, because the server uses `packages/engine` |
| Build Command | `bun install --frozen-lockfile --production --filter @scorehigh/server && bun run --cwd server build` |
| Start Command | `node server/dist/index.js` |
| Health Check Path | `/health` |

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | The connection string |
| `TRUST_PROXY` | `true` |
| `NODE_VERSION` | `24` |
| `BUN_VERSION` | `1.3.14` |

Render sets `PORT` itself. `https://<server>/health` should show `{"ok":true}`.

[`render.yaml`](../render.yaml) has the same settings. To use it, choose New, then Blueprint, and Render asks only for `DATABASE_URL`.

## 3. Live page

In Vercel, import the repository.

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Root Directory | `web` |
| Build and install commands | The defaults |
| `NEXT_PUBLIC_SERVER_URL` | The server's address, without a `/` at the end |

The address is written into the page when it is built, so deploy again after changing it.

## 4. Android app

```
cd client
bunx eas-cli@latest login
bunx eas-cli@latest env:set preview --name EXPO_PUBLIC_SERVER_URL --value https://<server> --visibility plaintext
bunx eas-cli@latest env:set preview --name EXPO_PUBLIC_WEB_URL --value https://<page> --visibility plaintext
bunx eas-cli@latest build --platform android --profile preview
```

The two addresses have to be set only once. In a copy of this project, run `bunx eas-cli@latest init` after logging in, with your own `owner`, `projectId` and `package` in `client/app.json`.

The build ends with a link that anyone can download the APK from. Expo keeps the signing key, and every update has to be signed with the same one.

Put each new link in the [README](../README.md#try-it) and in [`web/src/links.ts`](../web/src/links.ts).

iPhones can't install an app from a link like this without a paid Apple account.

## Updating

| Changed | What to do |
| --- | --- |
| `server/`, `web/` or the engine | Push to `main`. Render and Vercel deploy by themselves |
| `client/` | Build again and share the new link |
| A new kind of event | Server and live page first, then the app |

Render and Vercel don't wait for the checks in GitHub Actions unless you set them to, so run `bun run check` before pushing.

## If something is wrong

| What you see | Why, and what to do |
| --- | --- |
| The first page takes about a minute | A free Render server sleeps after 15 minutes without visitors. Open `/health` before showing it to someone |
| The app doesn't offer Share Live | It was built without the two addresses. Set them and build again |
| The page stays on "Loading the score" | `NEXT_PUBLIC_SERVER_URL` is missing or wrong. Correct it and deploy again |
| Render's log says "Check the settings" | The variable named below it is missing or wrong |
| Your own test matches are online | `server/.env` has the live database. Empty `DATABASE_URL` there to develop with a local one |
