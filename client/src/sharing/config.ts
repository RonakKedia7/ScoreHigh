import Constants from "expo-constants";

/**
 * While developing, the server runs on the computer that serves the app. A
 * tunnel only passes on the app itself, so there the address has to be set.
 */
const developmentServer = (): string | null => {
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return __DEV__ && host && !host.endsWith(".exp.direct")
    ? `http://${host}:3000`
    : null;
};

/** Null in a build without a server. Sharing isn't offered there. */
export const SERVER_URL: string | null =
  process.env.EXPO_PUBLIC_SERVER_URL?.replace(/\/+$/, "") ||
  developmentServer();

/** What the scorer sends to people. */
export const liveLink = (shareId: string): string =>
  `${SERVER_URL}/v1/matches/${shareId}`;
