# ScoreHigh server

Holds the matches that scorers choose to share, so that anyone with the link can follow them. Express, Socket.IO, PostgreSQL and the same [scoring engine](../packages/engine/) as the app.

The phone stays in charge. It saves every ball itself and sends a copy here when it can. A match that isn't shared never reaches the server.

## Run it

Run `bun install` in the repository's main folder once. Then, in `server/`, copy `.env.example` to `.env`:

| Command | What it does |
| --- | --- |
| `bun run dev` | Starts the server and restarts it on changes |
| `bun run check` | Type-check, lint and tests, on a real PostgreSQL that is made for the run. They include the app's own uploader, over a connection that drops, loses replies and delivers late |
| `bun run build` | Makes `dist/index.js` for Node.js |
| `bun run start` | Runs that build |

| Setting | Needed | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Online, yes | The PostgreSQL connection string. Without it, `bun run dev` starts a local database, kept in `server/.data`, from the `embedded-postgres` package |
| `PORT` | No | 3000 unless set. Render sets its own |
| `TRUST_PROXY` | On Render | `true` behind a host's proxy, so that rate limits see the visitor's address. `render.yaml` sets it |

The tests never use `.env`. They make a database for the run and delete it.

## Where things are

A request goes down this list, and the answer comes back up.

| Folder in `src/` | Its one job |
| --- | --- |
| `routes/` | Which address and method goes to which controller, and what runs before it |
| `middleware/` | Runs around the controllers: rate limits, privacy headers and the error handler |
| `controllers/` | Reads the request, calls the service and sends the answer. The only layer that knows about HTTP |
| `validation/` | Checks the form of everything that comes in |
| `services/` | The rules: who may change a match, and which uploads count |
| `repositories/` | All the SQL |
| `database/` | The connection pool, transactions and migrations |
| `live/` | Socket.IO: a room for each match, and the messages that viewers get |
| `errors/` | The errors that the phone and the web page can act on |
| `config/` | Reads the environment variables |

[`app.ts`](src/app.ts) puts the Express parts together, [`server.ts`](src/server.ts) adds Socket.IO on the same port, and [`index.ts`](src/index.ts) starts it.

## Requests

| Request | Who | What it does |
| --- | --- | --- |
| `PUT /v1/matches/:shareId` | Scorer | Starts sharing. Body: `{ match }` |
| `POST /v1/matches/:shareId/events` | Scorer | Sends balls or an undo. Body: `{ revision, after, events }` |
| `GET /v1/matches/:shareId` | Anyone | The match, its events and its revision |
| `DELETE /v1/matches/:shareId` | Scorer | Stops sharing and deletes the match |
| `GET /health` | Host | Is the server running? |

The scorer's requests carry `Authorization: Bearer <key>`. The phone makes up both the link's ID (16 random bytes) and the key (32), so sharing can start without a connection. The first request with an ID owns it. Only a hash of the key is stored.

Errors look like `{ code, message }`. The codes are in [`ApiError.ts`](src/errors/ApiError.ts).

## Viewers

The [live page](../web/) connects over Socket.IO. The scorer's phone never does: a request that can be repeated is safer than an open connection on weak ground internet.

| Message | From | What it means |
| --- | --- | --- |
| `watch` | Page | Send this match, and its changes from now on. The answer is the whole match, or an error code |
| `changed` | Server | Keep everything up to `after`, then add these events. `previous` is the revision this follows |
| `created` | Server | The phone has reached the server for the first time |
| `removed` | Server | The scorer stopped sharing |

A viewer joins the room before the match is read, so no ball can fall between the two. Changes are announced only once they are saved. The types are in [`protocol.ts`](src/live/protocol.ts), and the page uses the same ones.

The rooms are in this process's memory, so run one server. Several would need a [Socket.IO adapter](https://socket.io/docs/v4/adapter/) to pass changes between them.

## How syncing stays right

An upload means "keep everything up to `after`, then add these events". One form covers a new ball, an undo, and an hour without a connection.

- **`revision`** goes up with every change on the phone, undo included. Only a higher one is applied, so a request that arrives late or twice can't bring back an undone ball or add one twice. The answer is `stale` if the server has something newer.
- **`after`** names the last event to keep, by position and ID. If the server has a different one there, the answer is `outOfStep` and the phone sends the whole match with `after: null`.
- The events are checked against [`validation/`](src/validation/), then replayed by the engine. If it refuses any, nothing is saved.
- Requests for one match wait for each other, and each is one transaction.

After a match is removed, its row stays with no names or balls in it. This is how a late request is turned away, and how the link can say that sharing was stopped.

## Put it online

You need free accounts at [Neon](https://neon.com) for the database and [Render](https://render.com) for the server.

1. In Neon, make a project in the Singapore region and copy its connection string.
2. Push this repository to GitHub.
3. In Render, choose New, then Blueprint, and pick the repository. It reads [`render.yaml`](../render.yaml) and asks for `DATABASE_URL`: paste the connection string.
4. Open `https://<your service>.onrender.com/health`. It should show `{"ok":true}`.

The tables are made when the server starts. Keep development apart from this database: use the local one, or a separate Neon branch with its own connection string. Treat the connection string as a password: it belongs in Render's settings and your own `.env`, never in this repository.

On Render's free plan the server sleeps after 15 minutes without visitors, and the next one waits about a minute.

## Changing it

- To change the tables, add a migration in [`migrations.ts`](src/database/migrations.ts). Never edit one that has been deployed.
- A new kind of event in the engine doesn't compile here until [`eventSchema.ts`](src/validation/eventSchema.ts) accepts it. Deploy the server before releasing an app that sends it.
