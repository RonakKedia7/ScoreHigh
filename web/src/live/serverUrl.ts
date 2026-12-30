/** While developing, the scoring server runs on the same computer. */
export const serverUrl = (): string =>
  process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/+$/, "") ||
  `http://${typeof window === "undefined" ? "localhost" : window.location.hostname}:3000`;
