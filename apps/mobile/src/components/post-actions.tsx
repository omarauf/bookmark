import { Button, HStack, Image, Text, VStack } from "@expo/ui/swift-ui";
import {
  background,
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  lineLimit,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import type { SymbolViewProps } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCollections } from "@/data/collections";
import { plural } from "@/data/format";
import { marksOf, useUpdateItem } from "@/data/items";
import type { Post } from "@/data/types";
import { hasGlass, themes, useTheme } from "@/theme";

import { openOrganize } from "./organize-button";
import { SwiftInline } from "./swift-host";

export const actionBarHeight = 60;

type Action = {
  icon: Extract<SymbolViewProps["name"], string>;
  label: string;
  color?: string;
  onPress: () => void;
};

export function PostActions({ post, isImmersive }: { post: Post; isImmersive: boolean }) {
  const systemTheme = useTheme();
  const theme = isImmersive ? themes.dark : systemTheme;
  const insets = useSafeAreaInsets();
  const updateItem = useUpdateItem();
  const { collections } = useCollections();
  const { favorite, rate, tagIds, collectionIds, note } = marksOf(post);
  const collection = collections.find((entry) => entry.id === collectionIds[0]);
  const organize = () => openOrganize(post.id);

  const actions: Action[] = [
    {
      icon: favorite ? "heart.fill" : "heart",
      label: "Favorite",
      color: favorite ? theme.heart : undefined,
      onPress: () => updateItem(post, { favorite: !favorite }),
    },
    {
      icon: rate ? "star.fill" : "star",
      label: rate ? `${rate} / 10` : "Rate",
      color: rate ? theme.star : undefined,
      onPress: organize,
    },
    {
      icon: "tag",
      label: tagIds.length ? plural(tagIds.length, "tag") : "Tags",
      onPress: organize,
    },
    { icon: "folder", label: collection?.label ?? "Collect", onPress: organize },
    { icon: note ? "note.text" : "square.and.pencil", label: "Note", onPress: organize },
  ];

  return (
    <SwiftInline
      colorScheme={isImmersive ? "dark" : undefined}
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        width: undefined,
        bottom: Math.max(insets.bottom - 8, 12),
      }}
    >
      <HStack
        spacing={0}
        modifiers={[
          padding({ horizontal: 8 }),
          frame({ height: actionBarHeight }),
          hasGlass
            ? glassEffect({ glass: { variant: "regular", interactive: true }, shape: "capsule" })
            : background(theme.card, shapes.capsule()),
        ]}
      >
        {actions.map(({ icon, label, color, onPress }) => (
          <Button key={icon} onPress={onPress} modifiers={[buttonStyle("plain")]}>
            <VStack
              spacing={4}
              modifiers={[
                frame({ maxWidth: Infinity, maxHeight: Infinity }),
                contentShape(shapes.rectangle()),
                foregroundStyle(color ?? theme.text),
              ]}
            >
              <Image systemName={icon} size={19} modifiers={[frame({ height: 22 })]} />
              <Text modifiers={[font({ size: 11, weight: "medium" }), lineLimit(1)]}>{label}</Text>
            </VStack>
          </Button>
        ))}
      </HStack>
    </SwiftInline>
  );
}
