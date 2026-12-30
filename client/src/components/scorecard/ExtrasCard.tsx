import type { InningsScorecard } from "@/domain";
import { Text, View } from "react-native";
import CardFrame from "./CardFrame";

const ExtrasCard = ({ extras }: { extras: InningsScorecard["extras"] }) => {
  const rows = [
    ["Wides", extras.wides],
    ["No Balls", extras.noBalls],
    ["Byes", extras.byes],
    ["Leg Byes", extras.legByes],
    ["Penalties", extras.penalties],
  ];
  return (
    <CardFrame title="Extras" value={extras.total}>
      <View className="px-5 py-3">
        {rows.map(([label, runs]) => (
          <View key={label} className="flex-row justify-between py-2">
            <Text className="text-sm text-text-secondary">{label}</Text>
            <Text className="font-black text-text-primary">{runs}</Text>
          </View>
        ))}
      </View>
    </CardFrame>
  );
};

export default ExtrasCard;
