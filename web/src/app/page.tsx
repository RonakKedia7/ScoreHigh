import Link from "next/link";
import TextPage from "../components/TextPage";
import { ANDROID_APP } from "../links";

const BUTTON =
  "flex min-h-12 items-center justify-center rounded-control border-b-4 px-6 font-semibold";

export default function HomePage() {
  return (
    <TextPage>
      <h1 className="font-heading text-2xl font-semibold">
        Score cricket ball by ball, and let everyone follow
      </h1>
      <p className="mt-3">
        ScoreHigh is a scoring app for club and street cricket. It works without
        internet, keeps a full scorecard, and gives each match a live page that
        opens in any browser.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/demo"
          className={`${BUTTON} border-forestEdge bg-forest text-ivory`}
        >
          Watch the Demo Match
        </Link>
        <a
          href={ANDROID_APP}
          className={`${BUTTON} border border-edge bg-paper text-ink`}
        >
          Get the Android App
        </a>
      </div>
      <h2 className="mt-10 border-b border-ink pb-1.5 font-heading text-lg font-semibold">
        Following a match?
      </h2>
      <p className="mt-3 text-muted">
        Ask the scorer for the link. Each match has its own, and only people who
        have it can open it.
      </p>
    </TextPage>
  );
}
