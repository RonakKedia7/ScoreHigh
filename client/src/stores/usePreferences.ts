import { recall, remember } from "@/storage/preferences";
import { create } from "zustand";

/** "system" follows the phone. */
export type Appearance = "system" | "light" | "dark";

const readAppearance = (): Appearance => {
  const saved = recall("appearance");
  return saved === "light" || saved === "dark" ? saved : "system";
};

type Preferences = {
  appearance: Appearance;
  /** Keeps the screen on while a match is being scored. */
  keepAwake: boolean;
  vibration: boolean;
  setAppearance: (appearance: Appearance) => void;
  setKeepAwake: (keepAwake: boolean) => void;
  setVibration: (vibration: boolean) => void;
};

export const usePreferences = create<Preferences>((set) => ({
  appearance: readAppearance(),
  keepAwake: recall("keepAwake") !== "off",
  vibration: recall("vibration") !== "off",
  setAppearance: (appearance) => {
    set({ appearance });
    remember("appearance", appearance);
  },
  setKeepAwake: (keepAwake) => {
    set({ keepAwake });
    remember("keepAwake", keepAwake ? "on" : "off");
  },
  setVibration: (vibration) => {
    set({ vibration });
    remember("vibration", vibration ? "on" : "off");
  },
}));
