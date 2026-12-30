import { useDialog } from "@/stores/useDialog";
import { Modal, View } from "react-native";
import Button from "./Button";
import DoubleRule from "./DoubleRule";
import Text from "./Text";

/** Draws the open dialog over any screen. */
const DialogHost = () => {
  const { dialog, close } = useDialog();
  if (!dialog) return null;
  const { title, message, action } = dialog;
  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={close}
    >
      <View
        accessibilityViewIsModal
        className="flex-1 items-center justify-center bg-pavilion/60 px-6"
      >
        <View className="w-full max-w-[360px] rounded-card border border-ruleDark bg-sheet p-5">
          <Text heading accessibilityRole="header" className="text-xl text-ink">
            {title}
          </Text>
          <View className="mt-3">
            <DoubleRule />
          </View>
          <Text className="mt-3 text-base text-muted">{message}</Text>
          <View className="mt-6 flex-row gap-3">
            <Button
              label={action ? "Cancel" : "Close"}
              variant="plain"
              className="flex-1"
              onPress={close}
            />
            {action ? (
              <Button
                label={action.label}
                variant="danger"
                className="flex-1"
                onPress={() => {
                  close();
                  action.onPress();
                }}
              />
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DialogHost;
