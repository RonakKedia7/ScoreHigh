import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { followMatch, type LiveView } from "./followMatch";
import { serverUrl } from "./serverUrl";

/** The match behind a link, kept up to date while the page is open. */
export const useLiveMatch = (shareId: string, first: LiveView): LiveView => {
  const [view, setView] = useState(first);
  const start = useRef(first);

  useEffect(() => {
    const socket = io(serverUrl(), {
      autoConnect: false,
      forceNew: true,
      // Quicker to start. Networks that block it get plain requests.
      transports: ["websocket", "polling"],
      tryAllTransports: true,
    });
    const { refresh, stop } = followMatch(
      socket,
      shareId,
      setView,
      start.current,
    );
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      stop();
    };
  }, [shareId]);

  return view;
};
