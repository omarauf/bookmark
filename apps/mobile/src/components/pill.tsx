import { Text, View } from "react-native";

type PillProps = {
  text: string;
  style: { top?: number; right?: number; bottom?: number; left?: number };
};

export const Pill = ({ text, style }: PillProps) => (
  <View
    pointerEvents="none"
    style={{
      position: "absolute",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 14,
      backgroundColor: "rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    <Text
      style={{ fontSize: 13, fontWeight: "600", color: "#ffffff", fontVariant: ["tabular-nums"] }}
    >
      {text}
    </Text>
  </View>
);
