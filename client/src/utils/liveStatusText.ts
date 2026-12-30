import type { LiveStatus } from "@/sharing/uploader";

/** A word or two for the scoring screen. */
export const liveStatusLabel = (status: LiveStatus): string => {
  switch (status.type) {
    case "starting":
      return "Going live";
    case "live":
      return "Live";
    case "waiting":
      return status.for === "internet"
        ? "Waiting for internet"
        : "Waiting for the server";
    case "paused":
      return "Live page paused";
  }
};

/** What it means for the people watching, in a sentence. */
export const liveStatusText = (status: LiveStatus): string => {
  switch (status.type) {
    case "starting":
      return "Going live...";
    case "live":
      return "Live. The page follows every ball.";
    case "waiting":
      return status.for === "internet"
        ? "Waiting for internet. Keep scoring: missed balls are sent later."
        : "The server isn't answering. Keep scoring: missed balls are sent later.";
    case "paused":
      return `Paused. ${status.reason}`;
  }
};
