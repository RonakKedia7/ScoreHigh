# Design system

ScoreHigh looks like a scorebook in a cricket pavilion: deep green for the match
situation, ivory for players and figures, thin ruled lines instead of boxes.
There is one light theme.

## Where things live

| What | File |
|---|---|
| Colours | `client/src/constants/palette.json`, read by Tailwind and by code |
| Type sizes, weights, corners, shadow | `client/tailwind.config.js` |
| Fonts | `client/src/constants/fonts.ts` |
| Shared components | `client/src/components/ui/` |

The Tailwind config replaces Tailwind's own colours, text sizes, weights and
corners. A class outside the system, such as `bg-red-500`, does nothing.

## Rules

- **Text:** always use `ui/Text`, never React Native's own. Add `serif` for
  titles and team names only. Libre Caslon Text has one weight, so don't make it
  bold. Nothing is smaller than 13.
- **Colour:** green for headers and main actions, red only for wickets, errors,
  final confirmations and a match in progress, brass only for fine details. Use
  `brassDark` for text. `palette.test.ts` checks that every text colour is
  readable.
- **Touch:** at least 44px for every control.
- **Pressed states:** use `active:` classes. NativeWind doesn't support a
  `style` function on a `Pressable` that also has a `className`.
- **Scoring keys:** use `ui/Key`. It sinks when pressed and gives a light
  vibration, unless that is switched off in Settings.
- **Questions:** call `confirm()`. Use `ui/Sheet` for quick choices.
- **Errors:** put `ErrorBanner` where it can't be scrolled out of view.

## Live scoring screen

- The score sits on the green header, then the players, the over and the keys.
- The keys are fixed at the bottom. They shrink to 48px before the player
  figures start to scroll.
- Under 720px tall, the score is smaller and the over takes one line.
- While a name is being entered, the header is one line, to leave room for the
  keyboard.

## Components

`Header`, `Screen`, `Section`, `Text`, `Button`, `Key`, `IconButton`, `Choices`,
`Field`, `PlayerField`, `SwitchRow`, `ListRow`, `Sheet`, `DialogHost`, `ErrorBanner`,
`EmptyState`, `Badge`, `BallMarker`, `Turf` (the mown stripes).
