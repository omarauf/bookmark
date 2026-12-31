import { Button, HStack, Label, ProgressView } from "@expo/ui/swift-ui";
import { buttonStyle, controlSize, disabled, frame } from "@expo/ui/swift-ui/modifiers";
import { useMutation } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useVideoPlayer, VideoView } from "expo-video";
import { Linking, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OrganizeButton } from "@/components/organize-button";
import { Picture } from "@/components/picture";
import { SwiftInline } from "@/components/swift-host";
import { PlayMark } from "@/components/video-clip";
import { orpc, queryClient } from "@/data/api";
import { fileUrl } from "@/data/config";
import { animeFormat, formatCount, formatDate, parts, readable } from "@/data/format";
import { useItem } from "@/data/items";
import type { NormalizedMedia, Title, Youtube } from "@/data/types";
import { useTheme } from "@/theme";

export default function WatchItemScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const item = useItem(id);
  // Every item has an id and marks, but only these have a page here.
  if (!item || item.kind === "post" || item.kind === "profile") return null;

  return (
    <>
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <ScrollView
          contentInsetAdjustmentBehavior={item.kind === "video" ? "automatic" : "never"}
          contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
        >
          {item.kind === "video" ? <VideoDetail video={item} /> : <TitleDetail title={item} />}
        </ScrollView>
        <View style={{ position: "absolute", left: 20, right: 20, bottom: insets.bottom + 4 }}>
          <OrganizeButton id={id} prominent />
        </View>
      </View>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="arrow.up.right.square"
          onPress={() => Linking.openURL(item.url)}
        />
      </Stack.Toolbar>
    </>
  );
}

/** The two sources name things differently. */
function describe(title: Title) {
  if (title.kind === "anime") {
    return {
      source: "MyAnimeList",
      votes: title.numScoringUsers,
      plot: title.synopsis,
      line: parts(
        title.startSeasonYear,
        animeFormat(title.mediaType),
        title.numEpisodes && `${title.numEpisodes} episodes`,
      ),
      credits: [
        ["Studio", title.studios.join(", ")],
        ["Status", readable(title.status)],
        ["Source", readable(title.source)],
      ],
    };
  }
  return {
    source: "IMDb",
    votes: title.votes,
    plot: title.plot,
    line: parts(
      title.year,
      title.kind === "tv" ? title.seasons && `${title.seasons} seasons` : title.rated,
      title.runtime && `${title.runtime} min`,
    ),
    credits: [
      ["Director", title.directors.join(", ")],
      ["Writer", title.writers.join(", ")],
      ["Cast", title.actors.join(", ")],
      ["Released", title.released],
    ],
  };
}

function TitleDetail({ title }: { title: Title }) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const { rate } = title;
  const { source, votes, plot, line, credits } = describe(title);

  return (
    <>
      <Picture
        path={title.poster}
        blurRadius={20}
        style={{ width: "100%", height: height * 0.38 }}
      />
      <View style={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 16, marginTop: -76 }}>
          <View
            style={{
              width: 122,
              aspectRatio: 2 / 3,
              padding: 3,
              borderRadius: 15,
              borderCurve: "continuous",
              backgroundColor: theme.background,
            }}
          >
            <Picture path={title.poster} style={{ flex: 1, borderRadius: 12 }} />
          </View>
          <View style={{ flex: 1, gap: 4, paddingBottom: 4 }}>
            <Text selectable style={{ fontSize: 24, fontWeight: "700", color: theme.text }}>
              {title.caption}
            </Text>
            <Text style={{ fontSize: 14, color: theme.secondary }}>{line}</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 28 }}>
          {title.rating !== undefined && (
            <Score
              value={title.rating.toFixed(1)}
              label={`${source}, ${formatCount(votes ?? 0)} votes`}
              isStarred
            />
          )}
          <Score value={rate ? String(rate) : "–"} label="Your rating" />
        </View>
        {plot && (
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: theme.text }}>
            {plot}
          </Text>
        )}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {title.genres.map((genre) => (
            <Text
              key={genre}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 18,
                overflow: "hidden",
                fontSize: 14,
                fontWeight: "600",
                color: theme.text,
                backgroundColor: theme.fill,
              }}
            >
              {genre}
            </Text>
          ))}
        </View>
        {credits
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <View key={label} style={{ flexDirection: "row" }}>
              <Text style={{ width: 90, fontSize: 14, color: theme.secondary }}>{label}</Text>
              <Text selectable style={{ flex: 1, fontSize: 14, color: theme.text }}>
                {value}
              </Text>
            </View>
          ))}
      </View>
    </>
  );
}

function Score({ value, label, isStarred }: { value: string; label: string; isStarred?: true }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {isStarred && <SymbolView name="star.fill" size={17} tintColor={theme.star} />}
        <Text style={{ fontSize: 20, fontWeight: "700", color: theme.text }}>{value}</Text>
      </View>
      <Text style={{ fontSize: 13, color: theme.secondary }}>{label}</Text>
    </View>
  );
}

function VideoDetail({ video }: { video: Youtube }) {
  const theme = useTheme();
  const saved = video.media.find((entry) => entry.type === "video");
  const refresh = useMutation(
    orpc.youtube.refresh.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries({ queryKey: orpc.youtube.list.key() }),
    }),
  );

  return (
    <>
      {saved ? (
        <SavedVideo media={saved} />
      ) : (
        <Pressable onPress={() => Linking.openURL(video.url)} style={{ aspectRatio: 16 / 9 }}>
          <Picture path={video.thumbnail} style={{ flex: 1 }} />
          <PlayMark />
        </Pressable>
      )}
      <View style={{ padding: 16, gap: 14 }}>
        <Text selectable style={{ fontSize: 21, fontWeight: "700", color: theme.text }}>
          {video.caption}
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20, color: theme.secondary }}>
          {`${video.channelTitle} · ${formatDate(video.publishedAt)}\n${formatCount(video.views)} views · ${formatCount(video.likes)} likes · ${formatCount(video.comments)} comments`}
        </Text>
        <SwiftInline>
          <HStack spacing={10}>
            <JobButton
              title={saved ? "Downloaded" : "Download"}
              systemImage={saved ? "checkmark" : "arrow.down.to.line"}
              isDisabled={saved !== undefined}
              onPress={() => router.push({ pathname: "/download/[id]", params: { id: video.id } })}
            />
            <JobButton
              title="Refresh"
              systemImage="arrow.clockwise"
              isRunning={refresh.isPending}
              onPress={() => refresh.mutate({ id: video.id })}
            />
          </HStack>
        </SwiftInline>
        {video.description && (
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: theme.text }}>
            {video.description}
          </Text>
        )}
      </View>
    </>
  );
}

function SavedVideo({ media }: { media: NormalizedMedia }) {
  const player = useVideoPlayer(fileUrl(media.key) ?? null);
  return (
    <VideoView
      player={player}
      style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000000" }}
    />
  );
}

type JobButtonProps = {
  title: string;
  systemImage: "checkmark" | "arrow.down.to.line" | "arrow.clockwise";
  isRunning?: boolean;
  isDisabled?: boolean;
  onPress: () => void;
};

const JobButton = ({ title, systemImage, isRunning, isDisabled, onPress }: JobButtonProps) => (
  <Button
    onPress={onPress}
    modifiers={[buttonStyle("bordered"), controlSize("large"), disabled(isRunning || isDisabled)]}
  >
    <HStack modifiers={[frame({ maxWidth: Infinity })]}>
      {isRunning ? <ProgressView /> : <Label title={title} systemImage={systemImage} />}
    </HStack>
  </Button>
);
