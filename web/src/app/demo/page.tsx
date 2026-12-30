import type { Metadata } from "next";
import DemoPlayer from "../../demo/DemoPlayer";

const title = "Demo match";
const description = "See how a match looks to the people following it.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `ScoreHigh: ${title}`, description, type: "website" },
};

export default function DemoPage() {
  return <DemoPlayer />;
}
