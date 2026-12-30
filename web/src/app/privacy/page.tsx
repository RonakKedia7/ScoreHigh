import type { Metadata } from "next";
import type { ReactNode } from "react";
import TextPage from "../../components/TextPage";
import { SOURCE_CODE } from "../../links";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What ScoreHigh keeps, where, and how to remove it.",
};

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-8">
    <h2 className="border-b border-ink pb-1.5 font-heading text-lg font-semibold">
      {title}
    </h2>
    <div className="mt-3 space-y-3">{children}</div>
  </section>
);

export default function PrivacyPage() {
  return (
    <TextPage>
      <h1 className="font-heading text-2xl font-semibold">Privacy</h1>
      <p className="mt-1 text-sm text-muted">Last changed on 30 December 2026</p>
      <p className="mt-4">
        ScoreHigh has no accounts, no ads and no tracking. A match stays on the
        scorer&apos;s phone unless the scorer shares it.
      </p>
      <Part title="On the phone">
        <p>
          Matches, with the team and player names typed into them, and the
          app&apos;s settings. Deleting a match in the app removes it. The
          phone&apos;s own cloud backup may include the app&apos;s data.
        </p>
      </Part>
      <Part title="When a match is shared">
        <p>
          The match is sent to our server: team and player names, every ball,
          the settings, and the time each was recorded. Anyone who has the link
          can see it. Search engines are asked not to list it.
        </p>
        <p>
          It stays there until the scorer taps Stop Sharing or deletes the match
          on the phone. The names and balls are then deleted from the server. An
          empty record of the link remains, so that it can say that sharing was
          stopped. The database&apos;s own backups can hold older data for a
          short time.
        </p>
        <p>
          Scorers: please ask people before sharing their names, above all for
          children. First names or nicknames work just as well.
        </p>
      </Part>
      <Part title="When you follow a match">
        <p>
          This site sets no cookies. As with any website, the companies that run
          it receive your internet address: Vercel for these pages, Render for
          the scoring server and Neon for its database. The server uses it to
          limit how many requests one address can make, and doesn&apos;t save it
          with a match.
        </p>
        <p>
          A chat app that shows a preview of a link keeps the team names in it.
        </p>
      </Part>
      <Part title="Questions, or a match to remove">
        <p>
          Only the scorer&apos;s phone can stop sharing a match, so ask them
          first. If that isn&apos;t possible, or for anything else,{" "}
          <a href={`${SOURCE_CODE}/issues`} className="underline">
            write to us on GitHub
          </a>
          . Messages there are public, so leave out names and links to matches.
        </p>
      </Part>
    </TextPage>
  );
}
