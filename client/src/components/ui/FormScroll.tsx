import type { ReactNode } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

type FormScrollProps = {
  children: ReactNode;
  /** Kept clear between the line being written on and the keyboard. */
  clearance: number;
};

/**
 * A scrolling page with inputs. When the keyboard opens, or another input is
 * picked, it moves up with the keyboard until that input is in view.
 */
const FormScroll = ({ children, clearance }: FormScrollProps) => (
  <KeyboardAwareScrollView
    bottomOffset={clearance}
    keyboardShouldPersistTaps="handled"
    showsVerticalScrollIndicator={false}
    style={{ flex: 1 }}
    contentContainerStyle={{ flexGrow: 1 }}
  >
    {children}
  </KeyboardAwareScrollView>
);

export default FormScroll;
