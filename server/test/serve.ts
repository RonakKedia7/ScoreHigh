import type { AddressInfo } from "node:net";
import { buildServer } from "../src/server";

/** Kept from the start, because one test breaks the connection of the phone. */
const { fetch } = globalThis;

/** Starts the whole server, on a free port unless told otherwise. */
export const serve = async (
  options: Parameters<typeof buildServer>[0],
  port = 0,
) => {
  const { http, close } = buildServer(options);
  await new Promise<void>((resolve) => http.listen(port, resolve));
  const address = `http://localhost:${(http.address() as AddressInfo).port}`;
  return {
    address,
    request: async (path: string, init?: RequestInit) => {
      const response = await fetch(address + path, init);
      const text = await response.text();
      return {
        status: response.status,
        headers: Object.fromEntries(response.headers),
        body: text ? JSON.parse(text) : null,
      };
    },
    close,
  };
};
