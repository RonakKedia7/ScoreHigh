import Link from "next/link";
import type { ReactNode } from "react";
import { SOURCE_CODE } from "../links";
import Brand from "./Brand";

/** A page to read, with the brand above it and the site's links below. */
const TextPage = ({ children }: { children: ReactNode }) => (
  <div className="sheet lg:mx-auto lg:my-12 lg:max-w-2xl">
    <header className="bg-pavilion">
      <div className="mx-auto max-w-2xl px-5 py-4">
        <Link href="/" className="inline-block">
          <Brand />
        </Link>
      </div>
    </header>
    <main className="mx-auto max-w-2xl px-5 py-10">{children}</main>
    <footer className="mx-auto flex max-w-2xl gap-6 border-t border-rule px-5 py-4 text-sm text-muted">
      <Link href="/privacy" className="py-2 underline">
        Privacy
      </Link>
      <a href={SOURCE_CODE} className="py-2 underline">
        Source code
      </a>
    </footer>
  </div>
);

export default TextPage;
