import type { ReactNode } from "react";
import Brand from "./Brand";

/** A page with something to say and no score to show. */
const Message = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="sheet lg:mx-auto lg:my-12 lg:max-w-2xl">
    <header className="bg-pavilion">
      <div className="mx-auto max-w-2xl px-5 py-4">
        <Brand />
      </div>
    </header>
    <main role="status" className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="font-heading text-xl font-semibold">{title}</h1>
      {children ? <p className="mt-2 text-muted">{children}</p> : null}
    </main>
  </div>
);

export default Message;
