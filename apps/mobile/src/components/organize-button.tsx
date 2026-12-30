import { Button, Label } from "@expo/ui/swift-ui";
import {
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  padding,
} from "@expo/ui/swift-ui/modifiers";
import { router } from "expo-router";

import { hasGlass, useTheme } from "@/theme";

import { SwiftInline } from "./swift-host";

export const openOrganize = (id: string) =>
  router.push({ pathname: "/organize/[id]", params: { id } });

export const OrganizeButton = ({ id, prominent = false }: { id: string; prominent?: boolean }) => {
  const theme = useTheme();
  return (
    <SwiftInline>
      <Button
        onPress={() => openOrganize(id)}
        modifiers={[
          buttonStyle(prominent ? (hasGlass ? "glassProminent" : "borderedProminent") : "bordered"),
          controlSize("large"),
        ]}
      >
        <Label
          title="Rate and organize"
          systemImage="tag"
          modifiers={[
            font({ weight: "semibold" }),
            foregroundStyle(prominent ? theme.onTint : theme.text),
            padding({ vertical: 2 }),
            frame({ maxWidth: Infinity }),
          ]}
        />
      </Button>
    </SwiftInline>
  );
};
