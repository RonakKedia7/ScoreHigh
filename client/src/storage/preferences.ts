import Storage from "expo-sqlite/kv-store";

// Kept apart from the matches. A preference that can't be read or saved must
// never get in the way of scoring.

export const recall = (key: string): string | null => {
  try {
    return Storage.getItemSync(key);
  } catch {
    return null;
  }
};

export const remember = (key: string, value: string) => {
  try {
    Storage.setItemSync(key, value);
  } catch (error) {
    console.warn(`Couldn't save the ${key} setting`, error);
  }
};
