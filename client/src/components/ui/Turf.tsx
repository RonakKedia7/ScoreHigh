import { useWindowDimensions, View } from "react-native";

const STRIPE = 39;

/** Mown stripes behind the green headers. */
const Turf = () => {
  const { width } = useWindowDimensions();
  return (
    <View
      pointerEvents="none"
      className="absolute inset-0 flex-row overflow-hidden"
      style={{ gap: STRIPE, paddingLeft: STRIPE }}
    >
      {Array.from({ length: Math.ceil(width / (STRIPE * 2)) }, (_, index) => (
        <View key={index} className="bg-forest/25" style={{ width: STRIPE }} />
      ))}
    </View>
  );
};

export default Turf;
