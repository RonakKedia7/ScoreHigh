import { getRandomBytes } from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import type { KeyStore } from "./uploader";

/** Letters, digits, - and _, which are safe in a link. */
const randomText = (bytes: number): string =>
  btoa(String.fromCharCode(...getRandomBytes(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const nameOf = (shareId: string) => `share.${shareId}`;

/** In the phone's own secure storage, apart from the matches. */
export const phoneKeys: KeyStore = {
  get: (shareId) => SecureStore.getItem(nameOf(shareId)),
  remove: (shareId) => {
    SecureStore.deleteItemAsync(nameOf(shareId)).catch(() => {
      // It opens nothing any more, so it does no harm.
    });
  },
};

/** The server expects these sizes. The link can't be guessed, nor can the key. */
export const createShareKey = (): string => {
  const shareId = randomText(16);
  SecureStore.setItem(nameOf(shareId), randomText(32));
  return shareId;
};
