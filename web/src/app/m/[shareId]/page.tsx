import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Follow from "../../../components/Follow";
import { loadMatch } from "../../../live/loadMatch";
import { replayLive, scoreTitle } from "../../../live/replayLive";

type Props = { params: Promise<{ shareId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { live } = await loadMatch((await params).shareId);
  const state = live && replayLive(live);
  // A chat keeps this below the link, so it has no players and no old score.
  const teams = live
    ? `${live.match.teams.teamA.name} vs ${live.match.teams.teamB.name}`
    : "Live cricket score";
  const description = "Follow this match ball by ball.";
  return {
    title: state ? scoreTitle(state) : teams,
    description,
    // Matches have people's names in them.
    robots: { index: false, follow: false },
    openGraph: {
      title: teams,
      description,
      siteName: "ScoreHigh",
      type: "website",
    },
  };
}

/** The server puts the score in the page. The browser then keeps it going. */
export default async function LiveMatchPage({ params }: Props) {
  const { shareId } = await params;
  if (!/^[\w-]{22}$/.test(shareId)) notFound();
  return <Follow shareId={shareId} first={await loadMatch(shareId)} />;
}
