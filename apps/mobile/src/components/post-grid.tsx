import { ContentUnavailableView } from "@expo/ui/swift-ui";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { FlatList, Pressable, Text, View } from "react-native";

import { useCollections } from "@/data/collections";
import { formatDate, formatDuration } from "@/data/format";
import { type PostSource, postInput, postList } from "@/data/lists";
import { useStore } from "@/data/store";
import type { Display, Post } from "@/data/types";
import { usePages } from "@/hooks/use-pages";
import { useTheme } from "@/theme";

import { LoadState } from "./load-state";
import { Picture } from "./picture";
import { SwiftInline } from "./swift-host";

const gap = 2;
const columnsFor: Record<Display["size"], number> = { S: 4, M: 3, L: 2 };
const ratioFor: Record<Display["shape"], number> = { wide: 4 / 3, square: 1, tall: 3 / 4 };

type PostGridProps = {
  source: PostSource;
  /** Gets the number of posts, or undefined while they load. */
  header: (total?: number) => React.ReactElement;
  empty?: React.ReactElement;
};

const noPosts = <ContentUnavailableView title="No posts" systemImage="square.grid.2x2" />;

export function PostGrid({ source, header, empty = noPosts }: PostGridProps) {
  const { display, filters } = useStore();
  const { collections } = useCollections();
  const query = useInfiniteQuery(postList(postInput(source, filters, collections)));
  const { items, total, listProps } = usePages(query);
  const columns = columnsFor[display.size];

  return (
    <FlatList
      // FlatList cannot change numColumns while mounted.
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(post) => post.id}
      contentInsetAdjustmentBehavior="automatic"
      columnWrapperStyle={{ gap }}
      contentContainerStyle={{ gap }}
      ListHeaderComponent={header(total)}
      ListEmptyComponent={
        <SwiftInline style={{ marginTop: 80 }}>
          <LoadState query={query} empty={empty} />
        </SwiftInline>
      }
      {...listProps}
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
  const { display } = useStore();
  const [media] = post.media;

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
        {media ? (
          <Picture
            path={media.type === "video" ? media.thumbnail : media.key}
            contentFit={display.fit}
            style={{ flex: 1 }}
          />
        ) : (
          <Text
            numberOfLines={display.size === "S" ? 4 : 6}
            style={{ padding: 10, fontSize: display.size === "L" ? 15 : 12, color: theme.text }}
          >
            {post.caption}
          </Text>
        )}
        {post.media.length > 1 && <Badge icon="square.on.square" style={{ top: 5, right: 5 }} />}
        {media?.type === "video" && (
          <Badge
            icon="play.fill"
            label={media.duration ? formatDuration(media.duration) : undefined}
            style={{ bottom: 5, left: 5 }}
          />
        )}
        {post.favorite && <Badge icon="heart.fill" style={{ bottom: 5, right: 5 }} />}
      </View>
      {display.details && (
        <View style={{ paddingHorizontal: 6, paddingVertical: 5 }}>
          <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: "600", color: theme.text }}>
            {post.creator.name}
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
