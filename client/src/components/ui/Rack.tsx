import type { ReactNode } from "react";
import { View } from "react-native";

type RackProps = { className?: string; children: ReactNode };

/** The shallow tray that plates hang on. Its top edge is in shadow. */
const Rack = ({ className = "", children }: RackProps) => (
  <View
    className={`gap-1.5 rounded-control border border-t-[3px] border-rule border-t-ruleDark bg-tray p-1.5 ${className}`}
  >
    {children}
  </View>
);

export default Rack;
