import { Redirect } from "expo-router";

/** A link to a page that doesn't exist opens the match list. */
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
