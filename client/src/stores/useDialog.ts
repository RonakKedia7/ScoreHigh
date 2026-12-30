import { create } from "zustand";

export type Dialog = {
  title: string;
  message: string;
  /** Without one, the dialog only has a button to close it. */
  action?: { label: string; onPress: () => void };
};

type DialogStore = {
  dialog: Dialog | null;
  show: (dialog: Dialog) => void;
  close: () => void;
};

/** The one dialog that can be open. DialogHost draws it. */
export const useDialog = create<DialogStore>((set) => ({
  dialog: null,
  show: (dialog) => set({ dialog }),
  close: () => set({ dialog: null }),
}));
