import type { ReactNode } from "react";

/** Part of a page, under a ruled heading like a printed scorecard's. */
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mb-7">
    <h2 className="mb-3 border-b border-ink pb-1.5 font-heading text-lg font-semibold">
      {title}
    </h2>
    {children}
  </section>
);

export default Section;
