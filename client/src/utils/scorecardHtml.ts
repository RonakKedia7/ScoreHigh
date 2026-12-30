import { LIGHT } from "@/constants/colors";
import { LOGO_SVG } from "@/constants/logo";
import {
  count,
  inningsScorecard,
  resultText,
  tossText,
  type Innings,
  type MatchState,
  type ScoredDelivery,
} from "@/domain";
import { ballMark } from "./ballText";
import { overRuns } from "./inningsText";
import {
  bowlerExtrasText,
  didNotBatLabel,
  extrasText,
  overBowlers,
  oversText,
  plainOvers,
  wicketLines,
  wicketsTitle,
} from "./scorecardText";

// The printed scorecard. The phone's own print view turns this into a PDF, so
// it can only use fonts the phone already has.

/** Names are typed by people, so they can't be trusted as HTML. */
const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const cells = (values: (string | number)[], strong: number) =>
  values
    .map(
      (value, index) =>
        `<td class="figure${index === strong ? " strong" : ""}">${value}</td>`,
    )
    .join("");

const table = (title: string, columns: string[], rows: string) => `
  <table>
    <thead><tr><th class="title">${title}</th>${columns
      .map((name) => `<th class="figure">${name}</th>`)
      .join("")}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;

/** Each digit on its own plate, as on the scoreboard. */
const plates = (score: string) =>
  score.replace(/\d/g, (digit) => `<span class="plate">${digit}</span>`);

const ballClass = ({ delivery, wicket }: ScoredDelivery) => {
  if (wicket) return "ball wicket";
  const { kind, runs } = delivery;
  if (
    kind !== "fair" ||
    ("runsFrom" in delivery && delivery.runsFrom !== "bat")
  ) {
    return "ball extra";
  }
  if (runs && runs.ran === 0 && runs.boundary > 0) {
    return `ball boundary${runs.boundary === 6 ? " six" : ""}`;
  }
  return "ball";
};

const inningsHtml = (state: MatchState, innings: Innings) => {
  const card = inningsScorecard(state, innings);
  const breakdown = extrasText(card.extras);
  const name = `${escape(card.battingTeamName)}${card.round > 0 ? " (Super Over)" : ""}`;

  const batting = card.batting
    .map(
      (batter) => `<tr>
        <td><span class="strong">${escape(batter.player.name)}</span>
          <span class="note">${escape(batter.statusText)}</span></td>
        ${cells([batter.runs, batter.balls, batter.fours, batter.sixes, batter.strikeRate?.toFixed(1) ?? "-"], 0)}
      </tr>`,
    )
    .join("");
  const totals = `
    <tr><td colspan="5">Extras${breakdown ? ` <span class="muted">(${breakdown})</span>` : ""}</td>
      <td class="figure strong">${card.extras.total}</td></tr>
    <tr class="total"><td colspan="4"><span class="strong">Total</span>
      <span class="muted">${oversText(card.overs)}, run rate ${(card.runRate ?? 0).toFixed(2)}${card.target === null ? "" : `, target ${card.target}`}</span></td>
      <td class="score" colspan="2">${plates(`${card.runs}/${card.wickets}`)}</td></tr>`;

  const bowling = card.bowling
    .map((bowler) => {
      const extras = bowlerExtrasText(state, innings, bowler.player.id);
      return `<tr>
        <td><span class="strong">${escape(bowler.player.name)}</span>${extras ? ` <span class="muted">(${extras})</span>` : ""}</td>
        ${cells([plainOvers(bowler.overs), bowler.maidens, bowler.runs, bowler.wickets, bowler.economy?.toFixed(2) ?? "-"], 3)}
      </tr>`;
    })
    .join("");

  const wickets = wicketLines(innings, card)
    .map(
      ({ score, batter, overs, partnership }) => `<tr>
        <td>${batter ? `<span class="strong">${score}</span> ${escape(batter)}` : "Unbroken"}</td>
        <td class="figure">${overs}</td>
        <td class="figure">${partnership.runs} (${partnership.balls})</td>
      </tr>`,
    )
    .join("");

  const overs = innings.overs
    .map(
      (over, index) => `<div class="over">
        <div><span class="strong">${index + 1}</span> ${escape(overBowlers(innings, over))}
          <span class="runs">${count(overRuns(over), "run")}</span></div>
        ${over.deliveries
          .map(
            (ball) =>
              `<span class="${ballClass(ball)}">${ballMark(ball)}</span>`,
          )
          .join("")}
      </div>`,
    )
    .join("");
  const didNotBat = card.didNotBat.map((player) => escape(player.name));

  return `<section${card.round > 0 ? "" : ' class="main"'}>
    <h2><span>${name}</span><span class="strong">${card.runs}/${card.wickets} (${plainOvers(card.overs)})</span></h2>
    ${table("Batting", ["R", "B", "4s", "6s", "SR"], batting + totals)}
    ${didNotBat.length > 0 ? `<p><span class="muted">${didNotBatLabel(state, innings)}:</span> ${didNotBat.join(", ")}</p>` : ""}
    ${table("Bowling", ["O", "M", "R", "W", "Econ"], bowling)}
    ${wickets ? table(wicketsTitle(card), ["Over", card.fallOfWickets.length > 0 ? "Partnership" : "Runs (balls)"], wickets) : ""}
    <h3 class="title">Ball by Ball</h3>
    <div class="overs">${overs}</div>
  </section>`;
};

/** The whole match as a printable page. */
export const scorecardHtml = (state: MatchState): string => {
  const { teams, createdAt } = state.match;
  const title = `${escape(teams.teamA.name)} vs ${escape(teams.teamB.name)}`;
  const date = new Date(createdAt).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} | Scorecard</title>
  <style>${CSS}</style>
</head>
<body>
  <header>
    ${LOGO_SVG}
    <h1>${escape(teams.teamA.name)} vs ${escape(teams.teamB.name)}</h1>
    <div class="result">${escape(resultText(state) ?? "In progress")}</div>
    <div>${escape(tossText(state.match))}</div>
    <div>${date}, ${count(state.oversPerInnings, "over")} a side</div>
  </header>
  ${state.innings.map((innings) => inningsHtml(state, innings)).join("")}
  <footer>Scored with ScoreHigh</footer>
</body>
</html>`;
};

/** iOS takes the page margins from here, Android from the `@page` rule. */
export const PDF_MARGINS = { top: 36, bottom: 36, left: 36, right: 36 };

const SANS_FONTS = '-apple-system, Roboto, "Helvetica Neue", Arial, sans-serif';

const CSS = `
@page { margin: 36pt; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  color: ${LIGHT.ink};
  font: 13px/1.4 ${SANS_FONTS};
  font-variant-numeric: tabular-nums;
}
h1, h2, .title { font-weight: 600; }
header {
  background: ${LIGHT.pavilion};
  border-bottom: 3px solid ${LIGHT.brass};
  color: ${LIGHT.brassLight};
  padding: 20px 22px;
}
header svg { float: right; height: 58px; margin-left: 16px; width: 58px; }
h1 { color: ${LIGHT.ivory}; font-size: 26px; line-height: 1.25; }
.result { color: ${LIGHT.ivory}; font-size: 15px; font-weight: 600; margin: 4px 0; }
section {
  border-left: 4px double ${LIGHT.margin};
  break-inside: avoid;
  margin-top: 24px;
  padding-left: 12px;
}
.main { break-inside: auto; }
section + .main { break-before: page; }
h2 {
  border-bottom: 2px solid ${LIGHT.forest};
  color: ${LIGHT.forest};
  display: flex;
  font-size: 20px;
  gap: 16px;
  justify-content: space-between;
  padding-bottom: 6px;
}
table { border-collapse: collapse; break-inside: avoid; margin-top: 16px; width: 100%; }
h2, h3 { break-after: avoid; }
h3 { border-bottom: 1px solid ${LIGHT.ink}; margin-top: 16px; padding-bottom: 4px; }
th { border-bottom: 1px solid ${LIGHT.ink}; padding: 4px 0; text-align: left; vertical-align: bottom; }
th.figure { color: ${LIGHT.muted}; font-size: 12px; font-weight: 400; }
.title { font-size: 16px; }
td { border-bottom: 1px solid ${LIGHT.rule}; padding: 6px 0; vertical-align: top; }
tr { break-inside: avoid; }
.figure {
  border-left: 1px solid ${LIGHT.rule};
  min-width: 42px;
  padding-left: 8px;
  padding-right: 8px;
  text-align: center;
  white-space: nowrap;
}
.strong { font-weight: 600; }
.muted, .note { color: ${LIGHT.muted}; }
.note { display: block; font-size: 12px; }
.total td {
  border-bottom: 2px solid ${LIGHT.ink};
  border-top: 1px solid ${LIGHT.ink};
  padding: 8px 0;
  vertical-align: middle;
}
.score { font-size: 19px; font-weight: 700; text-align: right; white-space: nowrap; }
.plate {
  background: ${LIGHT.board};
  border-radius: 3px;
  color: ${LIGHT.ivory};
  display: inline-block;
  line-height: 26px;
  margin: 0 1px;
  text-align: center;
  width: 19px;
}
p { padding-top: 8px; }
.overs { font-size: 0; }
.over {
  border-bottom: 1px solid ${LIGHT.rule};
  break-inside: avoid;
  display: inline-block;
  font-size: 13px;
  padding: 6px 0 4px;
  vertical-align: top;
  width: 48%;
}
.over:nth-child(odd) { margin-right: 4%; }
.over div { padding-bottom: 3px; }
.runs { color: ${LIGHT.muted}; float: right; }
.ball {
  border: 1px solid ${LIGHT.ruleDark};
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  line-height: 20px;
  margin: 0 -1px 3px 0;
  min-width: 22px;
  padding: 0 5px;
  text-align: center;
}
.boundary { background: ${LIGHT.forest}; color: ${LIGHT.ivory}; }
.six { box-shadow: inset 0 -2px 0 ${LIGHT.brass}; }
.wicket { background: ${LIGHT.ball}; color: ${LIGHT.ivory}; }
.extra { background: ${LIGHT.cream}; color: ${LIGHT.brassDark}; }
footer { color: ${LIGHT.muted}; font-size: 11px; padding-top: 24px; text-align: center; }
`;
