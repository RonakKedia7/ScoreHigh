import {
  count,
  formatOvers,
  runRate,
  strikeRate,
  type Innings,
} from "@scorehigh/engine";
import {
  BATTING_COLUMNS,
  BOWLING_COLUMNS,
  economyText,
  rateText,
} from "@scorehigh/engine/display";
import StatTable from "./StatTable";

/** The batters, their partnership and the bowler, as on the scoring screen. */
const AtTheCrease = ({ innings }: { innings: Innings }) => {
  const { strikerId, nonStrikerId, batters, bowlers, overs, partnership } =
    innings;
  const atCrease = [strikerId, nonStrikerId].flatMap(
    (id) => batters.find(({ player }) => player.id === id) ?? [],
  );
  const bowlerId = overs.at(-1)?.bowlerIds.at(-1);
  const bowling = bowlers.filter(({ player }) => player.id === bowlerId);
  return (
    <section aria-label="Playing now" className="px-5 pt-4">
      <StatTable
        title="Batters"
        columns={BATTING_COLUMNS}
        rows={atCrease.map(({ player, runs, balls, fours, sixes }) => {
          const onStrike = player.id === strikerId;
          return {
            key: player.id,
            name: (
              <span className={onStrike ? "font-semibold" : ""}>
                <span aria-hidden className="inline-block w-4 text-xs text-brass">
                  {onStrike ? "▶" : ""}
                </span>
                {player.name}
                {onStrike ? <span className="sr-only">, on strike</span> : null}
              </span>
            ),
            values: [runs, balls, fours, sixes, rateText(strikeRate(runs, balls))],
          };
        })}
      />
      <p className="py-2 pl-4 text-sm text-muted">
        Partnership{" "}
        <span className="font-semibold text-ink">{partnership.runs}</span> (
        {count(partnership.balls, "ball")})
      </p>
      <StatTable
        title="Bowler"
        columns={BOWLING_COLUMNS}
        strong={3}
        rows={bowling.map(({ player, balls, maidens, runs, wickets }) => ({
          key: player.id,
          name: <span className="font-semibold">{player.name}</span>,
          values: [
            formatOvers(balls),
            maidens,
            runs,
            wickets,
            economyText(runRate(runs, balls)),
          ],
        }))}
      />
    </section>
  );
};

export default AtTheCrease;
