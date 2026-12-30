import Storage from "expo-sqlite/kv-store";
import { create } from "zustand";

// Kept apart from the matches. A preference that can't be read or saved must
// never get in the way of scoring.
const VIBRATION = "vibration";

const readVibration = (): boolean => {
  try {
    return Storage.getItemSync(VIBRATION) !== "off";
  } catch {
    return true;
  }
};

type Preferences = {
  vibration: boolean;
  setVibration: (vibration: boolean) => void;
};

export const usePreferences = create<Preferences>((set) => ({
  vibration: readVibration(),
  setVibration: (vibration) => {
    set({ vibration });
    try {
      Storage.setItemSync(VIBRATION, vibration ? "on" : "off");
    } catch (error) {
      console.warn("Couldn't save the vibration setting", error);
    }
  },
}));
