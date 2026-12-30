import type { MatchListItem } from "@/storage";
import { plainOvers } from "@scorehigh/engine/display";

export const matchName = ({ match: { teams } }: MatchListItem): string =>
  `${teams.teamA.name} vs ${teams.teamB.name}`;

/** "Sat 19 Dec", with the year once it isn't this one. */
export const matchDate = ({ match }: MatchListItem): string => {
  const date = new Date(match.createdAt);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(!thisYear && { year: "numeric" }),
  });
};

export type InningsLine = {
  team: string;
  /** Empty for a side that hasn't batted. */
  score: string;
  /** The overs, or that the side hasn't batted. */
  note: string;
};

/** A line for each innings, and for a side that hasn't batted. */
export const inningsLines = ({
  match: { teams },
  summary,
}: MatchListItem): InningsLine[] => {
  const batted = summary.innings.map((innings) => ({
    team: `${innings.round > 0 ? "Super Over: " : ""}${innings.teamName}`,
    score: `${innings.runs}/${innings.wickets}`,
    note: `(${plainOvers(innings.overs)})`,
  }));
  const waiting = [teams.teamA.name, teams.teamB.name]
    .filter(
      (team) => !summary.innings.some(({ teamName }) => teamName === team),
    )
    .map((team) => ({
      team,
      score: "",
      note: summary.finished ? "Did not bat" : "Yet to bat",
    }));
  return [...batted, ...waiting];
};
