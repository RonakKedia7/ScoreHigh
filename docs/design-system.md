# Design system

ScoreHigh looks like a scorebook in a cricket pavilion: deep green for the match
situation, ivory for players and figures, thin ruled lines instead of boxes.
There is a light
and a dark theme.

## Where things live

| What | File |
|---|---|
| Colours | `client/src/constants/palette.json`, the light and dark value of each name. Tailwind and code both read it |
| Type sizes, weights, corners, shadow | `client/tailwind.config.js` |
| Fonts | `client/src/constants/fonts.ts` |
| Shared components | `client/src/components/ui/` |
| Logo and icons | `client/assets/brand/` (SVG) and `client/assets/icons/` (PNG) |

The Tailwind config replaces Tailwind's own colours, text sizes, weights and
corners. A class outside the system, such as `bg-red-500`, does nothing.

## Rules

- **Text:** always use `ui/Text`, never React Native's own. Add `heading` for
  titles and team names only. It uses Barlow Semi Condensed, and everything else
  is Inter. Numbers stay in Inter by themselves, in headings too. Only the
  semibold of Barlow is bundled, so don't set another weight. Nothing is smaller than 13.
- **Colour:** green for headers and main actions, red only for wickets, errors,
  final confirmations and a match in progress, brass only for fine details and the
  second side in charts. Use
  `brassDark` for text. `palette.test.ts` checks that every text colour is
  readable.
- **Themes:** `ui/Theme` gives every colour class its light or dark value, so
  screens never ask which theme is on. For props that can't take a class, use
  `useColors()`. On a page, use `leaf` and `danger` for green and red text:
  `forest` and `ball` are fills that carry `ivory` text. The PDF is always light.
- **Text size:** text follows the phone's text size setting up to 1.15
  times, then stays the same, so the layout keeps its shape. The limits are in
  `client/src/constants/textScale.ts`. A new `TextInput` needs one set by hand.
- **Motion:** brief, and never in the way of the next tap. Reduced motion is
  respected. Screens slide and never fade: a fade shows the window through both
  screens, which looks like a blink.
- **Moments:** `ui/Moments` has the red stamp for a wicket, the glow for a fifty or
  hundred and the ball for a win. They play once, take no touches and end as a
  still picture. `latestMilestone` in the engine's `display` folder works out landmarks from the last ball.
- **Keyboard:** put inputs in `ui/Screen` or `ui/FormScroll`, never in a plain
  `ScrollView`. They move the page up with the keyboard until the line being
  written on is in view. A `Screen`'s footer rides on top of the keyboard.
- **Screen edges:** use `ui/Page`, not `SafeAreaView`, which adds its padding
  only after the screen has appeared and makes it jump.
- **Opening a screen:** use `router.navigate`, not `push`, so a double tap opens
  it once.
- **Touch:** at least 44px for every control.
- **Pressed states:** use `active:` classes. NativeWind doesn't support a
  `style` function on a `Pressable` that also has a `className`.
- **Things that click:** build them on `ui/Plate`. Its face sinks onto a solid
  lower edge, so it needs no shadow, and nothing around it moves. It gives a
  light vibration, unless that is switched off in Settings. There is no sound.
- **Choices** are plates on a `Rack`, and the picked one stays pressed in. **On and
  off** are words on a plate that slides in its slot. **Names** are written on a
  line. **Small numbers** use `ui/Stepper`, which can also be typed in.
- **Pages:** `ui/Screen` puts its content on a `BookPage`, with the red margin of a
  scorebook. Rows of settings are ruled off by themselves.
- **Questions:** call `confirm()`. Use `ui/Sheet` for quick choices.
- **Errors:** put `ErrorBanner` where it can't be scrolled out of view.

## Logo

A white ball whose stitched seam is an S. The mark is made for green. On a light
background use `logo-on-light.svg`, which has a green rim.

- `client/src/constants/logo.ts` holds the drawing that the app and the PDF use.
  A test keeps it equal to `client/assets/brand/mark.svg`.
- The PNG icons are drawn from the same mark. If it changes, export them again.
- The splash is two parts: the phone's own, with the ball on green, then
  `ui/BrandSplash`, which starts with the same ball in the same place
  and hangs the name plate by plate. Keep its
  size equal to `imageWidth` in `app.json`.

## Live scoring screen

- The score is `ui/NumberPlates`, and only the digits that change drop in. Plates
  get narrower for a long score, never shorter, so nothing below them moves.
- An over is a row of joined boxes, with an empty one for each ball to come. A dot
  ball is a dot, and a six has a brass line under it.
- The keys are plates with a deeper edge, on one tray across the screen.
- The score sits on the green header, then the players, the over and the keys.
- The keys are fixed at the bottom. They shrink to 48px before the player
  figures start to scroll.
- Under 720px tall, the score is smaller and the over takes one line.
- While a name is being entered, the header is one line, to leave room for the
  keyboard.

- A shared match has one line below the title: Live, or what it is waiting for. It
  never covers the score or asks for anything. Trouble with sharing is told there
  and on the Live Page screen, never in a dialog while someone is scoring.

## Home, new match and settings

- Home always has a card standing on the ground. It leads with the latest unfinished match and what it needs next. Only one
  button is green: Continue Scoring if there is a match, otherwise New Match.
- A saved match is a `ScorePanel`, a small scoreboard that is green in both themes.
  With no match in progress, the board shows 0/0.
- `TossCoin` picks the toss winner at once and only hides it until the coin lands,
  so starting early is safe. Picking a team by hand always wins.
- Setting up a match is one page. The rules open on their own screen, and their
  row sums them up in a line.
- Settings is for the phone: appearance, screen and vibration. Match Rules is for
  cricket, and its values are remembered for the next match.
- Settings for wides and no-balls show only while they count.
- Use `NumberRow` for a small number in a list of settings. Give it the same
  limits as `whyRulesInvalid`.

## Scorecard

- The screen and the PDF take their wording from `packages/engine/src/display/scorecardText.ts`,
  so they always agree.
- Each innings is on a `BookPage`, with the double red line of a scorebook's margin.
  The PDF has the same line.
- Names wrap and are never cut short. The dismissal is below the name, in the same
  column, so the ruled lines run unbroken.
- `StatHeader` and `StatValues` draw every batting and bowling table, with ruled
  columns. Runs stand
  out for batters, wickets for bowlers.
- A bowler's `wd` and `nb` are the runs given away, so they add up to the
  innings extras. Runs hit off a no-ball belong to the batter.
- Ball by ball stays closed until asked for.
- The PDF can't load the app's fonts, so it uses the phone's own.

## Charts

- They share the scorecard screen, behind the Scorecard and Charts choice. Their
  figures come from `packages/engine/src/charts.ts`, and always add up to the total.
- The side that batted first is `leaf` and the other is `brass`, in every chart.
  Those two stay apart for colour-blind readers in both themes, so check any
  replacement. Red dots are wickets.
- Tap an over to read its figures above the chart. A screen reader changes the
  over by swiping up or down.
- `ChartFrame` draws the axes. Its numbers are SVG text, the one exception to
  using `ui/Text`.
- An innings of one over, such as a Super Over, has no runs per over chart.

## Components

`Theme`, `Page`, `BookPage`, `Header`, `Screen`, `FormScroll`, `Section`, `Text`, `Plate`, `Rack`, `NumberPlates`, `Button`, `Key`, `ToolKey`, `IconButton`, `Choices`,
`Field`, `PlayerField`, `SwitchRow`, `Stepper`, `NumberRow`, `DoubleRule`, `ListRow`, `Sheet`, `DialogHost`, `ErrorBanner`,
`EmptyState`, `LogoMark`, `BrandSplash`, `Moments`, `Badge`, `BallMarker`, `Turf` (the mown stripes).

## Live page

- `web/` takes its colours, text sizes and corners from the app's Tailwind settings
  and `palette.json`, so change them there. It follows the browser's light or dark
  setting.
- Its parts look like the app's but are built for browsers: tables are real tables,
  and a chart is a slider that the arrow keys move.
- Wording, chart shapes and ball colours that both show belong in
  `packages/engine/src/display/`.
- It always says whether the score is live, reconnecting, or waiting for the scorer
  after 10 quiet minutes, and never takes away a score it already has.
- A chat keeps a copy of a link's preview, so the preview has the team names only.

## The live page on a laptop

From 1024px wide, the live score and the scorecard are two sheets side by side, and
the score stays in view while the scorecard scrolls. Behind them is a drawing of a
cricket ground, `web/src/components/Ground.tsx`. Its colours are in `globals.css` and
are only for the drawing. Text never sits on it directly: put anything new on a
`sheet`. Phones and tablets keep the single column.
