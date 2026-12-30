# Releasing ScoreHigh

## Before a release

1. Run `bun run check` in the main folder and `bunx expo-doctor` in `client/`.
2. Push to `main` and wait for CI. It builds an installable Android test APK, which you can download from the run in the Actions tab.
3. Install the APK on a phone and go through the list below.
4. Raise `version` in `client/app.json`. The first release is 1.0.0.

### Phone checklist

CI can't check these.

- [ ] The icon, splash screen and status bar look right.
- [ ] Opening the app goes from the phone's splash to the spinning ball without a jump, and the name is hung plate by plate.
- [ ] Screens slide in without a blink.
- [ ] Switch the phone to dark mode, then pick Light and Dark in Settings. The buttons of the navigation bar stay visible.
- [ ] The screen stays on while scoring, and match rules survive a restart.
- [ ] Score a full match next to a paper scorebook. Every total and figure agrees.
- [ ] Turn on flight mode and score an over.
- [ ] Force-close the app mid-over, mid-wicket (before choosing the next batter) and at the innings break. It continues exactly each time.
- [ ] Scoring keys, plates and switches vibrate, and stop when that is switched off in Settings.
- [ ] The score plates, the W stamp after a wicket, the glow for a fifty and the ball for a win play smoothly, and never delay the next tap.
- [ ] Share a match live from More Options, and open the link on another phone.
- [ ] Turn on flight mode and score an over with an undo in it. The scoring screen says that it is waiting for internet. Turn flight mode off: it goes back to Live, and the page has the same balls.
- [ ] Force-close the app while it is waiting, then open it with a connection. The page catches up.
- [ ] Stop sharing. The link says that sharing was stopped.
- [ ] Undo from the result back into the last over.
- [ ] Tap each input, top to bottom: new match, openers, next batter, next bowler, wicket and more options. The page moves up smoothly with the keyboard and the input stays in view. It settles back when the keyboard closes.
- [ ] On New Match, Start Match sits right on top of the keyboard and can be pressed.
- [ ] Tap and scroll the charts. The figures above each chart follow the over that was tapped.
- [ ] Set the phone's text size to its largest. Text grows a little, then stops, and every screen keeps its shape.
- [ ] With TalkBack or VoiceOver on, score an over.
- [ ] Print or save the scorecard as a PDF.
- [ ] Update from the previous version. Old matches are still there.

## Publishing

The CI APK is signed with a test key, so stores won't accept it. [EAS Build](https://docs.expo.dev/build/introduction/) makes and keeps the real signing keys, and builds for iOS without needing a Mac:

```
cd client
bunx eas-cli@latest login
bunx eas-cli@latest build:configure
bunx eas-cli@latest build --platform all --profile production
bunx eas-cli@latest submit --platform all
```

You need:

- A [Google Play developer account](https://play.google.com/console/signup) and an [Apple Developer Program](https://developer.apple.com/programs/) membership.
- A privacy policy page. Matches stay on the phone unless the scorer shares one. A shared match, with its team and player names, is sent to our server and can be seen by anyone with the link, until the scorer stops sharing or deletes the match. There are no accounts, ads or tracking. A phone's own cloud backup may include them.
- Screenshots and a description.

The app ID `com.ronakkedia.scorehigh` can't be changed once the app is in a store.

## Changing saved data

Old matches must open in every new version:

- To change the tables, add a migration in `client/src/storage/migrations.ts`. Never edit an old one.
- Never change the meaning of an existing event in `packages/engine/src/events.ts`. Add a new event or an optional field.
- If a scoring rule changes, matches already saved are recalculated with the new rule.
