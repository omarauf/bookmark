import { Button, Circle, HStack, ScrollView, Text } from "@expo/ui/swift-ui";
import {
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/theme";

export type Chip = { id: string; label: string; color?: string };

type ChipsProps = { chips: Chip[]; selected: string[]; onPress: (id: string) => void };

export function Chips({ chips, selected, onPress }: ChipsProps) {
  const theme = useTheme();
  return (
    <ScrollView axes="horizontal" showsIndicators={false}>
      <HStack spacing={8}>
        {chips.map(({ id, label, color }) => {
          const isOn = selected.includes(id);
          return (
            <Button key={id} onPress={() => onPress(id)} modifiers={[buttonStyle("plain")]}>
              <HStack
                spacing={7}
                modifiers={[
                  padding({ horizontal: 14, vertical: 8 }),
                  background(isOn ? theme.tint : theme.fill, shapes.capsule()),
                ]}
              >
                {color && !isOn && (
                  <Circle modifiers={[foregroundStyle(color), frame({ width: 9, height: 9 })]} />
                )}
                <Text
                  modifiers={[
                    font({ textStyle: "subheadline", weight: "semibold" }),
                    foregroundStyle(isOn ? theme.onTint : theme.text),
                  ]}
                >
                  {label}
                </Text>
              </HStack>
            </Button>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
