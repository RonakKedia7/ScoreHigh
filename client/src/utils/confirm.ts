import { Alert } from "react-native";

/** Asks before something that is easy to press by mistake. */
export const confirm = (
  title: string,
  message: string,
  action: string,
  onConfirm: () => void,
) =>
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: action, style: "destructive", onPress: onConfirm },
  ]);
