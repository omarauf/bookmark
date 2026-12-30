import { router } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";

import type { Profile, WatchItem } from "@/data/types";
import { useTheme } from "@/theme";

import { SceneImage } from "./scene-image";

/** Movies, videos and profiles filed in the same place as the posts below them. */
export function OtherItems({ items }: { items: (WatchItem | Profile)[] }) {
  const theme = useTheme();
  if (items.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
    >
      {items.map((item) => {
        const isProfile = "username" in item;
        return (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({
                pathname: isProfile ? "/profile/[id]" : "/watch-item/[id]",
                params: { id: item.id },
              })
            }
            style={{ width: 84, gap: 6, alignItems: "center" }}
          >
            <SceneImage
              scene={isProfile ? item.avatar : item.scene}
              style={{ width: 84, height: 84, borderRadius: isProfile ? 42 : 14 }}
            />
            <Text numberOfLines={1} style={{ fontSize: 12, color: theme.text }}>
              {item.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
