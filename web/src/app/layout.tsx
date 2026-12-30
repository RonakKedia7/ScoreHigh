import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { FAVICON } from "../brand";
import Ground from "../components/Ground";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Live scores – ScoreHigh", template: "%s – ScoreHigh" },
  description: "Follow a cricket match ball by ball.",
  icons: { icon: { url: FAVICON, type: "image/svg+xml" } },
  referrer: "no-referrer",
  // Phones would turn some scores into numbers to call.
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0F2E22" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Ground />
        {children}
      </body>
    </html>
  );
}
