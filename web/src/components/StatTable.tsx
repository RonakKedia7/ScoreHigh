import type { ReactNode } from "react";

type Row = {
  key: string;
  name: ReactNode;
  values: (string | number)[];
};

type StatTableProps = {
  title: string;
  /** A heading in the style of a page section. */
  heading?: boolean;
  columns: string[];
  /** The column that stands out: runs for batters, wickets for bowlers. */
  strong?: number;
  rows: Row[];
};

/** What the short column names stand for. */
const MEANING: Record<string, string> = {
  R: "Runs", B: "Balls", "4s": "Fours", "6s": "Sixes", SR: "Strike rate",
  O: "Overs", M: "Maidens", W: "Wickets", Econ: "Economy",
};

const widthOf = (index: number, columns: number) =>
  index === columns - 1 ? "w-[52px]" : index === 0 ? "w-9" : "w-7";

/** Columns are ruled from top to bottom, as in a scorebook. */
const StatTable = ({ title, heading, columns, strong = 0, rows }: StatTableProps) => (
  <table className="w-full table-fixed border-collapse">
    <thead>
      <tr className="border-b border-ink">
        <th
          scope="col"
          className={`text-left ${heading ? "pb-1.5 font-heading text-lg font-semibold" : "text-xs font-semibold text-muted"}`}
        >
          {title}
        </th>
        {columns.map((column, index) => (
          <th
            key={column}
            scope="col"
            abbr={MEANING[column]}
            className={`border-l border-rule text-center text-xs ${widthOf(index, columns.length)} ${index === strong ? "font-semibold" : "font-normal text-muted"}`}
          >
            <abbr title={MEANING[column]} className="no-underline">
              {column}
            </abbr>
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(({ key, name, values }) => (
        <tr key={key} className="border-b border-rule">
          <th scope="row" className="break-words py-2 pr-2 text-left font-normal">
            {name}
          </th>
          {values.map((value, index) => (
            <td
              key={index}
              className={`border-l border-rule text-center align-top text-sm leading-[22px] ${index === strong ? "py-2 font-semibold" : "py-2 text-muted"}`}
            >
              {value}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export default StatTable;
