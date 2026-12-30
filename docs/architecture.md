# Architecture

How ScoreHigh's parts fit together, and why they are built this way. For how a ball becomes a score, see [the scoring engine](scoring-engine.md).

## The whole system

```mermaid
flowchart LR
  subgraph phone["Scorer's phone"]
    app["App<br/>React Native"] --> sqlite[("SQLite")]
    sqlite --> uploader["Uploader"]
  end
  subgraph render["Render"]
    http["HTTP API<br/>Express"] --> service["Match service"]
    service --> rooms["Rooms<br/>Socket.IO"]
  end
  subgraph vercel["Vercel"]
    next["Live page<br/>Next.js"]
  end
  uploader -- "HTTP, repeated until it works" --> http
  service <--> postgres[("PostgreSQL<br/>Neon")]
  next -- "first score" --> http
  rooms -- "every change" --> browser["Viewers' browsers"]
  next -- "page" --> browser
```

The app, the server and the live page all run the same [`@scorehigh/engine`](../packages/engine/). None of them has a scoring rule of its own.

| Part | Built with | Its job |
| --- | --- | --- |
| [`client/`](../client/) | Expo, React Native, Zustand, NativeWind, SQLite | Scoring, scorecards and charts. Works without internet |
| [`packages/engine/`](../packages/engine/) | TypeScript, no dependencies | Works out everything about a match from its events |
| [`server/`](../server/) | Express, Socket.IO, PostgreSQL, Zod | Keeps shared matches and passes changes on to viewers |
| [`web/`](../web/) | Next.js, React, Tailwind | The page that viewers open |

They live in one repository as a Bun workspace, so a change to the engine is checked against everything that uses it.

## One idea behind everything: events

A match is stored as an ordered list of what the scorer did, such as "a boundary four off the bat" or "Noor comes in to bat". Scores are never stored as the truth. They are worked out by replaying the list.

- **Undo** removes the last event. Nothing has to be reversed by hand.
- **Figures can't disagree**, because they all come from the same list.
- **Syncing** means making two lists equal, which is much simpler than merging scores.
- **The server can check a match** by replaying it, instead of trusting the phone.

The cost is replaying the whole match after each ball. That is small: two full 50-over innings, 700 events, take about 0.1 ms on an M-series Mac. The phone's screen keeps the replayed state, so it only does this once an action.

The match list is the one exception. It keeps a copy of each headline score, so that it opens without replaying every match. The copy is written in the same transaction as the event.

## Scoring a ball

```mermaid
sequenceDiagram
  actor Scorer
  participant Screen
  participant Store as Match store
  participant Engine
  participant DB as SQLite
  participant Uploader
  Scorer->>Screen: taps 4
  Screen->>Store: record(event)
  Store->>Engine: tryEvent(match, events, event)
  Engine-->>Store: new state, or a reason to refuse
  Store->>DB: one transaction: event, headline score, share marked
  Store-->>Screen: new state
  Store-)Uploader: something changed
```

The order matters. An event is checked, then saved, and only then shown. If saving fails, the screen still shows the old score, so what the scorer sees is always what is stored. The uploader runs on its own, and nothing that goes wrong there can reach the scoring keys.

## Sharing from the phone

Sharing has to survive bad signal, a closed app, and an undo of a ball that has already been sent.

**The phone is in charge.** It makes up the link's ID (16 random bytes) and a private key (32 random bytes) itself, so sharing can start with no connection. The first request with an ID owns it. The server keeps only a hash of the key, and the phone keeps the key in its secure storage.

**The queue is the database.** There is no separate list of requests waiting to go. Each shared match has a revision that goes up in the same transaction as every ball or undo. If it is higher than the last revision the server confirmed, there is something to send. A crash can't lose that.

**One kind of upload covers everything:** "keep all events up to this one, then add these".

```mermaid
sequenceDiagram
  participant Phone
  participant Server
  Phone->>Server: revision 7, after event 6, add [ball]
  Server-->>Phone: reply is lost
  Note over Phone: sends the same thing again
  Phone->>Server: revision 7, after event 6, add [ball]
  Server-->>Phone: fine, already have it
  Note over Phone: the scorer undoes the ball
  Phone->>Server: revision 8, after event 6, add nothing
  Server-->>Phone: fine
```

| What goes wrong | What happens |
| --- | --- |
| The reply is lost and the upload is repeated | Same revision and same last event: confirmed again, changed once |
| An old request arrives late | Its revision isn't higher, so it is refused. An undone ball can't come back |
| The two lists differ | The last event to keep has another ID, so the phone sends the whole match |
| No signal for an hour | One upload carries everything since the last one that worked |
| Sharing is stopped while offline | The phone remembers, and removes the page once it is back online |

Uploads for one match wait for each other on a row lock, and each is one transaction. The server replays the result before saving, and refuses a match that breaks the rules.

## Following a match

```mermaid
sequenceDiagram
  participant Browser
  participant Next as Next.js
  participant Server
  Browser->>Next: open the link
  Next->>Server: GET the match
  Next-->>Browser: page with the score in it
  Browser->>Server: Socket.IO: watch this match
  Note over Server: joins the room, then reads the match
  Server-->>Browser: the whole match, revision 7
  Server-)Browser: changed: 7 to 8, after event 6, add [ball]
  Note over Browser: replays and shows it
```

- **The first score is in the page itself**, so it shows before any JavaScript runs. If the server doesn't answer within 3 seconds, the page arrives without it and the browser goes on trying.
- **Joining comes before reading.** The other way round, a ball between the two would be missed.
- **Every change names the revision it follows.** If the browser has a different one, it has missed something and loads the match again. It never has to guess.
- **Changes are announced after they are saved**, so nobody sees a ball that then disappears.

## What is stored

```mermaid
erDiagram
  matches ||--o{ events : "phone"
  matches |o--o{ shares : "phone"
  shared_matches ||--o{ shared_events : "server"
  matches {
    text id PK
    text setup "teams, toss, rules"
    text summary "headline score"
  }
  events {
    text match_id PK
    int sequence PK
    text id
    text event
  }
  shares {
    text share_id PK
    text match_id
    int revision
    int uploaded_revision
    int synced "events the server surely has"
    int stopped
  }
  shared_matches {
    text share_id PK
    bytea key_hash
    jsonb match "null once stopped"
    int revision
  }
  shared_events {
    text share_id PK
    int sequence PK
    text id
    jsonb event
  }
```

When sharing stops, the server deletes the events and the match, and keeps the row. That is how a late request is turned away, and how the link can say what happened.

Both databases change through numbered migrations that are never edited once released.

## Decisions

| Decision | Instead of | Why | What it costs |
| --- | --- | --- | --- |
| Store events | Store scores | Undo, syncing and checking become simple | Replaying after every ball |
| One shared engine | Rules on each side | The phone, server and page can't disagree | All three must be able to run TypeScript |
| HTTP for the scorer | A socket for everyone | A request can be repeated safely, and needs no open connection on weak signal | A little more delay than an open socket |
| Socket.IO for viewers | Asking every few seconds | Balls arrive at once, with rooms and reconnecting built in | One server process, unless an adapter is added |
| A private key for each match | Accounts | Nobody has to sign up to score | If the phone is lost, nobody can go on scoring or stop sharing |
| Own server | Firebase or Supabase | It can replay and check every ball | More to run |
| Names as play goes on | Saved players | Fits how street and club matches start, and two players called Rahul are never mixed up | No career statistics |

## Privacy and safety

- A match leaves the phone only if the scorer shares it. The [privacy page](https://scorehigh-steel.vercel.app/privacy) says what is kept.
- A link can't be guessed: it has 128 random bits. Search engines are asked not to list matches.
- Everything that comes in is checked by a schema, then by the engine. Extra fields are refused.
- There are limits on requests from one address, on the size of a body, and on how often a viewer can load a match.
- Error replies never include internal details.

## Measured

On 30 December 2026, with 60 balls sent one after another from a Mac on home Wi-Fi to the server in Singapore, on Render's and Neon's free plans:

| From sending a ball until a viewer has it | |
| --- | --- |
| Half of them within | 152 ms |
| 95% within | 317 ms |
| Slowest | 604 ms |

This leaves out the phone's own work before sending. A free server that has gone to sleep takes about a minute to wake, which isn't counted here.

## How it is tested

| What | How |
| --- | --- |
| The rules | Every [worked example](scoring-rules.md#11-worked-examples) is a test |
| The figures | Hundreds of random whole matches, where batters, bowlers, extras, partnerships and charts must add up after every event |
| Old matches | A saved match from the first version must still give the same scorecard |
| Syncing | The app's own storage and uploader run against the real server and PostgreSQL, over a connection that drops, loses replies and delivers late |
| The live page | Its own connection code follows whole random matches with viewers who come and go, and a server that restarts |
| Screens | Rendered with real matches, in the app and on the page |

GitHub Actions runs all of it on every push, and builds the server, the page and an Android test APK.

## Limits

- One server process. The rooms are in its memory, so a second one needs a [Socket.IO adapter](https://socket.io/docs/v4/adapter/).
- One phone scores a match. It can't be handed over.
- Matches of up to 50 overs, without revised targets such as DLS. The [scoring rules](scoring-rules.md#13-not-supported) have the full list.
