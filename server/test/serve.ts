import type { AddressInfo } from "node:net";
import { buildApp } from "../src/app";

/** Kept from the start, because one test breaks the connection of the phone. */
const { fetch } = globalThis;

/** Starts the app on a free port. */
export const serve = async (options: Parameters<typeof buildApp>[0]) => {
  const server = buildApp(options).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address() as AddressInfo;
  const address = `http://localhost:${port}`;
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
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};
