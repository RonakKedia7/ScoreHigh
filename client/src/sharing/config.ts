import Constants from "expo-constants";

/**
 * While developing, the server and the live page run on the computer that
 * serves the app. A tunnel only passes on the app itself, so there the
 * addresses have to be set.
 */
const onThisComputer = (port: number): string | null => {
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  return __DEV__ && host && !host.endsWith(".exp.direct")
    ? `http://${host}:${port}`
    : null;
};

const withoutSlash = (address: string | undefined) =>
  address?.replace(/\/+$/, "") || null;

/** Null in a build without a server. */
export const SERVER_URL: string | null =
  withoutSlash(process.env.EXPO_PUBLIC_SERVER_URL) ?? onThisComputer(3000);

/** Where people follow a match. */
const WEB_URL: string | null =
  withoutSlash(process.env.EXPO_PUBLIC_WEB_URL) ?? onThisComputer(3001);

/** Without both there is nothing to send people. */
export const CAN_SHARE = SERVER_URL !== null && WEB_URL !== null;

/** What the scorer sends to people. */
export const liveLink = (shareId: string): string => `${WEB_URL}/m/${shareId}`;
