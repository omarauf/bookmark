import { router, Stack } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";

import { Badge } from "@/components/post-grid";
import { SceneImage } from "@/components/scene-image";
import { type Option, Segments, SwiftInline } from "@/components/swift-host";
import { formatCount, formatDate, formatDuration, watchSubtitle } from "@/data/format";
import { addWatchItem, marksOf, useLibrary } from "@/data/store";
import type { Title, Video, WatchItem } from "@/data/types";
import { useTheme } from "@/theme";

type Section = "titles" | "anime" | "youtube";
type Sort = "added" | "rating" | "mine" | "name";

const sections: Option<Section>[] = [
  { value: "titles", label: "Movies & TV" },
  { value: "anime", label: "Anime" },
  { value: "youtube", label: "YouTube" },
];

const sorts: Option<Sort>[] = [
  { value: "added", label: "Recently added" },
  { value: "rating", label: "Highest rated" },
  { value: "mine", label: "Your rating" },
  { value: "name", label: "Title" },
];

const kindsIn: Record<Section, WatchItem["kind"][]> = {
  titles: ["movie", "tv"],
  anime: ["anime"],
  youtube: ["video"],
};

const newKind = { titles: "movie", anime: "anime", youtube: "video" } as const;

const open = (id: string) => router.push({ pathname: "/watch-item/[id]", params: { id } });

export function WatchScreen() {
  const { watch, marks } = useLibrary();
  const [section, setSection] = useState<Section>("titles");
  const [sort, setSort] = useState<Sort>("added");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const sortKey = (item: WatchItem) => {
    if (sort === "rating") return item.kind === "video" ? item.views : (item.rating ?? 0);
    if (sort === "mine") return marksOf(marks, item.id).rate;
    return new Date(item.addedAt).getTime();
  };
  const items = watch
    .filter(
      (item) =>
        kindsIn[section].includes(item.kind) &&
        (!favoritesOnly || marksOf(marks, item.id).favorite),
    )
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sortKey(b) - sortKey(a)));

  const columns = section === "youtube" ? 1 : 3;
  const add = () =>
    Alert.prompt("Add to Watch", "Type a title", (name) => {
      if (name.trim()) addWatchItem(newKind[section], name.trim());
    });

  return (
    <>
      <FlatList
        // FlatList cannot change numColumns while mounted.
        key={columns}
        data={items}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        columnWrapperStyle={columns > 1 ? { gap: 10 } : undefined}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}
        ListHeaderComponent={
          <View style={{ paddingTop: 4 }}>
            <SwiftInline>
              <Segments options={sections} value={section} onChange={setSection} />
            </SwiftInline>
          </View>
        }
        ListEmptyComponent={<EmptyFavorites />}
        renderItem={({ item }) =>
          item.kind === "video" ? <VideoCard video={item} /> : <Poster title={item} />
        }
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="line.3.horizontal.decrease">
          <Stack.Toolbar.Menu inline title="Sort by">
            {sorts.map(({ value, label }) => (
              <Stack.Toolbar.MenuAction
                key={value}
                isOn={sort === value}
                onPress={() => setSort(value)}
              >
                {value === "rating" && section === "youtube" ? "Most viewed" : label}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.MenuAction
            icon="heart"
            isOn={favoritesOnly}
            onPress={() => setFavoritesOnly(!favoritesOnly)}
          >
            Favorites only
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button icon="plus" onPress={add} />
      </Stack.Toolbar>
    </>
  );
}

function EmptyFavorites() {
  const theme = useTheme();
  return (
    <Text style={{ paddingTop: 80, textAlign: "center", fontSize: 15, color: theme.secondary }}>
      No favorites here yet
    </Text>
  );
}

function Poster({ title }: { title: Title }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => open(title.id)}
      style={({ pressed }) => ({ flex: 1, maxWidth: "31.5%", gap: 6, opacity: pressed ? 0.7 : 1 })}
    >
      <View
        style={{
          aspectRatio: 2 / 3,
          borderRadius: 12,
          borderCurve: "continuous",
          overflow: "hidden",
        }}
      >
        <SceneImage scene={title.scene} style={{ flex: 1 }} />
        {title.rating !== undefined && (
          <Badge
            icon="star.fill"
            iconColor="#fbbf24"
            label={title.rating.toFixed(1)}
            style={{ left: 6, bottom: 6 }}
          />
        )}
      </View>
      <View>
        <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>
          {title.name}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: theme.secondary }}>
          {watchSubtitle(title)}
        </Text>
      </View>
    </Pressable>
  );
}

function VideoCard({ video }: { video: Video }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => open(video.id)}
      style={({ pressed }) => ({ gap: 8, opacity: pressed ? 0.7 : 1 })}
    >
      <View
        style={{
          aspectRatio: 16 / 9,
          borderRadius: 18,
          borderCurve: "continuous",
          overflow: "hidden",
        }}
      >
        <SceneImage scene={video.scene} style={{ flex: 1 }} />
        {video.downloaded && (
          <Badge icon="arrow.down.to.line" label="Downloaded" style={{ top: 8, left: 8 }} />
        )}
        {video.duration > 0 && (
          <Badge
            icon="play.fill"
            label={formatDuration(video.duration)}
            style={{ right: 8, bottom: 8 }}
          />
        )}
      </View>
      <View style={{ gap: 2 }}>
        <Text numberOfLines={1} style={{ fontSize: 16, fontWeight: "600", color: theme.text }}>
          {video.name}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: theme.secondary }}>
          {[video.channel, `${formatCount(video.views)} views`, formatDate(video.publishedAt)].join(
            " · ",
          )}
        </Text>
      </View>
    </Pressable>
  );
}
