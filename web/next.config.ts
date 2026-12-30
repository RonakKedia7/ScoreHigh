import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import { join } from "node:path";

/** This computer on the Wi-Fi, so a phone can open the page while developing. */
const ownAddresses = () =>
  Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter(({ family, internal }) => family === "IPv4" && !internal)
    .map(({ address }) => address);

const config: NextConfig = {
  allowedDevOrigins: ownAddresses(),
  poweredByHeader: false,
  // The engine and the brand's drawings are outside this folder.
  turbopack: { root: join(import.meta.dirname, "..") },
  headers: () =>
    Promise.resolve([
    {
      // Matches have people's names in them.
      source: "/m/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    },
    {
      source: "/:path*",
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    },
  ]),
};

export default config;
