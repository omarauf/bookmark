import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { FlatList, Pressable, Text, View } from "react-native";

import { formatDate, formatDuration } from "@/data/format";
import type { PostSource } from "@/data/queries";
import { marksOf, useLibrary } from "@/data/store";
import type { Display, Post } from "@/data/types";
import { useTheme } from "@/theme";

import { SceneImage } from "./scene-image";

const gap = 2;
const columnsFor: Record<Display["size"], number> = { S: 4, M: 3, L: 2 };
const ratioFor: Record<Display["shape"], number> = { wide: 4 / 3, square: 1, tall: 3 / 4 };

type PostGridProps = {
  posts: Post[];
  source: PostSource;
  header?: React.ReactElement;
  empty?: React.ReactElement;
};

export function PostGrid({ posts, source, header, empty }: PostGridProps) {
  const { display } = useLibrary();
  const columns = columnsFor[display.size];

  return (
    <FlatList
      // FlatList cannot change numColumns while mounted.
      key={columns}
      data={posts}
      numColumns={columns}
      keyExtractor={(post) => post.id}
      contentInsetAdjustmentBehavior="automatic"
      columnWrapperStyle={{ gap }}
      contentContainerStyle={{ gap }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      renderItem={({ item }) => (
        <PostTile
          post={item}
          // Keeps the last row's tiles the same width as the rest.
          width={`${100 / columns}%`}
          onPress={() =>
            router.push({ pathname: "/post/[id]", params: { id: item.id, from: source } })
          }
        />
      )}
    />
  );
}

type PostTileProps = { post: Post; width: `${number}%`; onPress: () => void };

function PostTile({ post, width, onPress }: PostTileProps) {
  const theme = useTheme();
  const { display, marks, profiles } = useLibrary();
  const [scene] = post.scenes;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({ maxWidth: width, flex: 1, opacity: pressed ? 0.7 : 1 })}
    >
      <View
        style={{
          aspectRatio: ratioFor[display.shape],
          backgroundColor: theme.fill,
          overflow: "hidden",
        }}
      >
        {scene ? (
          <SceneImage scene={scene} contentFit={display.fit} style={{ flex: 1 }} />
        ) : (
          <Text
            numberOfLines={display.size === "S" ? 4 : 6}
            style={{ padding: 10, fontSize: display.size === "L" ? 15 : 12, color: theme.text }}
          >
            {post.caption}
          </Text>
        )}
        {post.type === "carousel" && <Badge icon="square.on.square" style={{ top: 5, right: 5 }} />}
        {post.duration !== undefined && (
          <Badge
            icon="play.fill"
            label={formatDuration(post.duration)}
            style={{ bottom: 5, left: 5 }}
          />
        )}
        {marksOf(marks, post.id).favorite && (
          <Badge icon="heart.fill" style={{ bottom: 5, right: 5 }} />
        )}
      </View>
      {display.details && (
        <View style={{ paddingHorizontal: 6, paddingVertical: 5 }}>
          <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: "600", color: theme.text }}>
            {profiles.find((profile) => profile.id === post.creatorId)?.name}
          </Text>
          <Text numberOfLines={1} style={{ fontSize: 11, color: theme.secondary }}>
            {formatDate(post.publishedAt)}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

type BadgeProps = {
  icon: SymbolViewProps["name"];
  label?: string;
  iconColor?: string;
  style: { top?: number; right?: number; bottom?: number; left?: number };
};

export const Badge = ({ icon, label, iconColor = "#ffffff", style }: BadgeProps) => (
  <View
    style={{
      position: "absolute",
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderRadius: 7,
      borderCurve: "continuous",
      backgroundColor: "rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    <SymbolView name={icon} size={11} tintColor={iconColor} />
    {label && (
      <Text
        style={{ color: "#ffffff", fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] }}
      >
        {label}
      </Text>
    )}
  </View>
);
