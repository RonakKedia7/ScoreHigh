import type { Upload } from "@/storage/shareRepository";
import type { Match } from "@scorehigh/engine";

export type Answer =
  | { ok: true }
  | {
      ok: false;
      /**
       * "offline": there was no answer. "busy": the server can't help now.
       * The rest come from the server, in server/src/errors/ApiError.ts.
       */
      code: string;
      message: string;
      /** The revision the server has, if that was the trouble. */
      revision?: number;
    };

const TIMEOUT_MS = 20_000;

/** The server's requests for the scorer's phone. They never throw. */
export const createServer = (baseUrl: string) => {
  const send = async (
    method: "PUT" | "POST" | "DELETE",
    path: string,
    key: string,
    body?: object,
  ): Promise<Answer> => {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`${baseUrl}/v1/matches/${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${key}`,
          ...(body && { "Content-Type": "application/json" }),
        },
        body: body && JSON.stringify(body),
        signal: abort.signal,
      });
      if (response.status === 204) return { ok: true };
      const text = await response.text();
      if (response.status >= 500 || response.status === 429) {
        return { ok: false, code: "busy", message: "" };
      }
      // Public Wi-Fi can answer with a sign-in page of its own, which isn't JSON.
      const answer = JSON.parse(text);
      if (response.ok && typeof answer.revision === "number") {
        return { ok: true };
      }
      if (typeof answer.code === "string") return { ...answer, ok: false };
      return { ok: false, code: "offline", message: "" };
    } catch {
      return { ok: false, code: "offline", message: "" };
    } finally {
      clearTimeout(timer);
    }
  };

  return {
    share: (shareId: string, key: string, match: Match) =>
      send("PUT", shareId, key, { match }),
    upload: (shareId: string, key: string, upload: Upload) =>
      send("POST", `${shareId}/events`, key, upload),
    remove: (shareId: string, key: string) => send("DELETE", shareId, key),
  };
};

export type Server = ReturnType<typeof createServer>;
