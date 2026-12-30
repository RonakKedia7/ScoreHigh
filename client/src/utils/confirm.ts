import { useDialog } from "@/stores/useDialog";

/** Asks before something that is easy to press by mistake. */
export const confirm = (
  title: string,
  message: string,
  action: string,
  onConfirm: () => void,
) =>
  useDialog
    .getState()
    .show({ title, message, action: { label: action, onPress: onConfirm } });
