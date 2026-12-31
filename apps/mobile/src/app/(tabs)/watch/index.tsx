import { ContentUnavailableView } from "@expo/ui/swift-ui";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";

import { LoadState } from "@/components/load-state";
import { Picture } from "@/components/picture";
import { Badge } from "@/components/post-grid";
import { type Option, Segments, SwiftInline } from "@/components/swift-host";
import { orpc, queryClient } from "@/data/api";
import { formatCount, formatDate, formatDuration, watchSubtitle } from "@/data/format";
import { animeList, titleList, videoList } from "@/data/lists";
import type { Title, WatchItem, Youtube } from "@/data/types";
import { type PagedQuery, usePages } from "@/hooks/use-pages";
import { useTheme } from "@/theme";

type Section = "titles" | "anime" | "youtube";
type TitleSort = "addedAt" | "rating" | "year";
type VideoSort = "addedAt" | "publishedAt" | "views" | "duration";

const sections: Option<Section>[] = [
  { value: "titles", label: "Movies & TV" },
  { value: "anime", label: "Anime" },
  { value: "youtube", label: "YouTube" },
];

const titleSorts: Option<TitleSort>[] = [
  { value: "addedAt", label: "Recently added" },
  { value: "rating", label: "Highest rated" },
  { value: "year", label: "Newest release" },
];

const videoSorts: Option<VideoSort>[] = [
  { value: "addedAt", label: "Recently added" },
  { value: "publishedAt", label: "Newest upload" },
  { value: "views", label: "Most viewed" },
  { value: "duration", label: "Shortest" },
];

const kinds: Option<"movie" | "tv">[] = [
  { value: "movie", label: "Movies" },
  { value: "tv", label: "TV series" },
];

const downloads: Option<"downloaded" | "not_downloaded">[] = [
  { value: "downloaded", label: "Downloaded" },
  { value: "not_downloaded", label: "Not downloaded" },
];

const addPrompts: Record<Section, [title: string, message: string]> = {
  titles: ["Add a movie or series", "Paste its IMDb link or ID"],
  anime: ["Add an anime", "Paste its MyAnimeList link or ID"],
  youtube: ["Add a video", "Paste its YouTube link or ID"],
};

const routes = { titles: "imdb", anime: "anime", youtube: "youtube" } as const;

const open = (id: string) => router.push({ pathname: "/watch-item/[id]", params: { id } });

export default function WatchScreen() {
  const [section, setSection] = useState<Section>("titles");
  const [titleSort, setTitleSort] = useState<TitleSort>("addedAt");
  const [videoSort, setVideoSort] = useState<VideoSort>("addedAt");
  const [kind, setKind] = useState<"movie" | "tv">();
  const [downloadStatus, setDownloadStatus] = useState<"downloaded" | "not_downloaded">();

  const titles = useInfiniteQuery({
    ...titleList({ kind, sortBy: titleSort }),
    enabled: section === "titles",
  });
  const anime = useInfiniteQuery({
    ...animeList({ sortBy: titleSort }),
    enabled: section === "anime",
  });
  const youtube = useInfiniteQuery({
    ...videoList({ downloadStatus, sortBy: videoSort }),
    enabled: section === "youtube",
  });
  const query = { titles, anime, youtube }[section] as PagedQuery<WatchItem>;
  const { items, listProps } = usePages(query);

  const onSuccess = () => queryClient.invalidateQueries({ queryKey: orpc[routes[section]].key() });
  const addTitle = useMutation(orpc.imdb.add.mutationOptions({ onSuccess }));
  const addAnime = useMutation(orpc.anime.add.mutationOptions({ onSuccess }));
  const addVideo = useMutation(orpc.youtube.add.mutationOptions({ onSuccess }));

  const add = () => {
    const { mutate } = { titles: addTitle, anime: addAnime, youtube: addVideo }[section];
    Alert.prompt(...addPrompts[section], (source) => {
      if (source.trim()) mutate({ source });
    });
  };

  const columns = section === "youtube" ? 1 : 3;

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
        ListEmptyComponent={
          <SwiftInline style={{ marginTop: 80 }}>
            <LoadState
              query={query}
              empty={<ContentUnavailableView title="Nothing here yet" systemImage="play.tv" />}
            />
          </SwiftInline>
        }
        renderItem={({ item }) =>
          item.kind === "video" ? <VideoCard video={item} /> : <Poster title={item} />
        }
        {...listProps}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="line.3.horizontal.decrease">
          {section === "youtube"
            ? videoSorts.map(({ value, label }) => (
                <Stack.Toolbar.MenuAction
                  key={value}
                  isOn={videoSort === value}
                  onPress={() => setVideoSort(value)}
                >
                  {label}
                </Stack.Toolbar.MenuAction>
              ))
            : titleSorts.map(({ value, label }) => (
                <Stack.Toolbar.MenuAction
                  key={value}
                  isOn={titleSort === value}
                  onPress={() => setTitleSort(value)}
                >
                  {label}
                </Stack.Toolbar.MenuAction>
              ))}
          {section !== "anime" && (
            <Stack.Toolbar.Menu inline title="Show only">
              {section === "titles"
                ? kinds.map(({ value, label }) => (
                    <Stack.Toolbar.MenuAction
                      key={value}
                      isOn={kind === value}
                      onPress={() => setKind(kind === value ? undefined : value)}
                    >
                      {label}
                    </Stack.Toolbar.MenuAction>
                  ))
                : downloads.map(({ value, label }) => (
                    <Stack.Toolbar.MenuAction
                      key={value}
                      isOn={downloadStatus === value}
                      onPress={() =>
                        setDownloadStatus(downloadStatus === value ? undefined : value)
                      }
                    >
                      {label}
                    </Stack.Toolbar.MenuAction>
                  ))}
            </Stack.Toolbar.Menu>
          )}
        </Stack.Toolbar.Menu>
        <Stack.Toolbar.Button icon="plus" onPress={add} />
      </Stack.Toolbar>
    </>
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
        <Picture path={title.poster} style={{ flex: 1 }} />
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
          {title.caption}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: theme.secondary }}>
          {watchSubtitle(title)}
        </Text>
      </View>
    </Pressable>
  );
}

function VideoCard({ video }: { video: Youtube }) {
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
        <Picture path={video.thumbnail} style={{ flex: 1 }} />
        {video.media.some((entry) => entry.type === "video") && (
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
          {video.caption}
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: theme.secondary }}>
          {[
            video.channelTitle,
            `${formatCount(video.views)} views`,
            formatDate(video.publishedAt),
          ].join(" · ")}
        </Text>
      </View>
    </Pressable>
  );
}
