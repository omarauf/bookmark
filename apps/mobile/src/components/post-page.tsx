import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, Text, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatCount, formatDate, postMusic, postStats } from "@/data/format";
import type { NormalizedMedia, Post } from "@/data/types";
import { useTheme } from "@/theme";

import { MediaPager } from "./media-pager";
import { Avatar } from "./picture";
import { actionBarHeight } from "./post-actions";
import { VideoClip, VideoProgress } from "./video-clip";

const navigationBarHeight = 54;
const expandedCaptionHeight = 260;

type PostPageProps = { post: Post; width: number; height: number; isActive: boolean };

export function PostPage({ post, width, height, isActive }: PostPageProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const top = insets.top + navigationBarHeight;
  const bottom = insets.bottom + actionBarHeight + 16;

  if (post.platform === "tiktok") {
    return (
      <View style={{ width, height, backgroundColor: "#000000" }}>
        <ImmersivePost
          post={post}
          width={width}
          height={height}
          isActive={isActive}
          top={top}
          bottom={bottom}
        />
      </View>
    );
  }

  return (
    <View
      style={{
        width,
        height,
        paddingTop: top,
        paddingBottom: bottom,
        backgroundColor: theme.background,
      }}
    >
      {post.platform === "instagram" ? (
        <InstagramPost post={post} width={width} isActive={isActive} />
      ) : (
        <TwitterPost post={post} width={width} isActive={isActive} />
      )}
    </View>
  );
}

type CreatorProps = { creator: Post["creator"]; color: string; subtitleColor: string };

const Creator = ({ creator, color, subtitleColor }: CreatorProps) => (
  <Pressable
    onPress={() => router.push({ pathname: "/profile/[id]", params: { id: creator.id } })}
    style={{ flexDirection: "row", alignItems: "center", gap: 11 }}
  >
    <Avatar path={creator.avatar} />
    <View style={{ flexShrink: 1 }}>
      <Text numberOfLines={1} style={{ fontSize: 15, fontWeight: "600", color }}>
        {creator.name}
      </Text>
      <Text numberOfLines={1} style={{ fontSize: 13, color: subtitleColor }}>
        @{creator.username}
      </Text>
    </View>
  </Pressable>
);

function Caption({ text, color }: { text?: string; color: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!text) return null;

  const caption = (
    <Text
      numberOfLines={isExpanded ? undefined : 3}
      onPress={() => setIsExpanded(!isExpanded)}
      style={{ fontSize: 15, lineHeight: 21, color }}
    >
      {text}
    </Text>
  );
  if (!isExpanded) return caption;
  return (
    <ScrollView bounces={false} style={{ flexGrow: 0, maxHeight: expandedCaptionHeight }}>
      {caption}
    </ScrollView>
  );
}

/** Follows the shape of the first picture, within limits that leave room for the text. */
function mediaRatio([first]: NormalizedMedia[], tallest: number) {
  if (!first?.width || !first.height) return 1;
  return Math.min(Math.max(first.width / first.height, tallest), 1.91);
}

function InstagramPost({ post, width, isActive }: Omit<PostPageProps, "height">) {
  const theme = useTheme();
  const music = postMusic(post);
  const location = post.platform === "instagram" ? post.location?.name : undefined;

  return (
    <>
      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
        <Creator creator={post.creator} color={theme.text} subtitleColor={theme.secondary} />
      </View>
      <View style={{ width, aspectRatio: mediaRatio(post.media, 9 / 16), flexShrink: 1 }}>
        <MediaPager media={post.media} width={width} isActive={isActive} />
      </View>
      <View style={{ padding: 16, gap: 8 }}>
        <Text style={{ fontSize: 13, color: theme.secondary, fontVariant: ["tabular-nums"] }}>
          {[
            ...postStats(post).map(({ value, label }) => `${formatCount(value)} ${label}`),
            formatDate(post.publishedAt),
          ].join("   ")}
        </Text>
        <Caption text={post.caption} color={theme.text} />
        {location && <IconLine icon="mappin.and.ellipse" text={location} color={theme.secondary} />}
        {music && <IconLine icon="music.note" text={music} color={theme.secondary} />}
      </View>
    </>
  );
}

type ImmersivePostProps = PostPageProps & { top: number; bottom: number };

function ImmersivePost({ post, width, height, isActive, top, bottom }: ImmersivePostProps) {
  const [first] = post.media;
  const music = postMusic(post);

  const details = (
    <>
      <Creator creator={post.creator} color="#ffffff" subtitleColor="rgba(255,255,255,0.75)" />
      <Caption text={post.caption} color="#ffffff" />
      {music && <IconLine icon="music.note" text={music} color="#ffffff" />}
      <Text style={{ fontSize: 13, fontWeight: "500", color: "#ffffff" }}>
        {postStats(post)
          .map(({ value, label }) => `${formatCount(value)} ${label}`)
          .join("   ")}
      </Text>
    </>
  );

  if (first?.type === "video") {
    return (
      <VideoClip
        media={first}
        isActive={isActive}
        // Fills the screen only when that crops little.
        contentFit={first.width / first.height < 0.65 ? "cover" : "contain"}
        controls={(clip) => (
          <Shade bottom={bottom}>
            {details}
            <VideoProgress clip={clip} />
          </Shade>
        )}
      />
    );
  }
  return (
    <>
      <View style={{ width, height }}>
        <MediaPager media={post.media} width={width} isActive={isActive} counterTop={top} />
      </View>
      <Shade bottom={bottom}>{details}</Shade>
    </>
  );
}

const Shade = ({ bottom, children }: React.PropsWithChildren<{ bottom: number }>) => (
  <View
    pointerEvents="box-none"
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      gap: 10,
      paddingTop: 120,
      paddingHorizontal: 20,
      paddingBottom: bottom,
      experimental_backgroundImage:
        "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.72) 45%, rgba(0,0,0,0.92))",
    }}
  >
    {children}
  </View>
);

const card: ViewStyle = { borderRadius: 18, borderCurve: "continuous", overflow: "hidden" };

function TwitterPost({ post, width, isActive }: Omit<PostPageProps, "height">) {
  const theme = useTheme();
  const { quoteItem: quote } = post;
  const mediaWidth = width - 32;

  return (
    <ScrollView
      // Without a bounce, a swipe at either end moves on to the next post.
      bounces={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 14 }}
    >
      <Creator creator={post.creator} color={theme.text} subtitleColor={theme.secondary} />
      {post.caption && (
        <Text selectable style={{ fontSize: 20, lineHeight: 28, color: theme.text }}>
          {post.caption}
        </Text>
      )}
      {post.media.length > 0 && (
        <View style={{ ...card, width: mediaWidth, aspectRatio: mediaRatio(post.media, 3 / 4) }}>
          <MediaPager media={post.media} width={mediaWidth} isActive={isActive} />
        </View>
      )}
      {quote && (
        <View style={{ ...card, borderWidth: 1, borderColor: theme.separator }}>
          <View style={{ padding: 14, gap: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Avatar path={quote.creator.avatar} size={24} />
              <Text style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>
                {quote.creator.name}
              </Text>
              <Text numberOfLines={1} style={{ flex: 1, fontSize: 14, color: theme.secondary }}>
                @{quote.creator.username}
              </Text>
            </View>
            {quote.caption && (
              <Text style={{ fontSize: 15, lineHeight: 21, color: theme.text }}>
                {quote.caption}
              </Text>
            )}
          </View>
          {quote.media.length > 0 && (
            <View style={{ width: mediaWidth, aspectRatio: mediaRatio(quote.media, 1) }}>
              <MediaPager
                media={quote.media}
                width={mediaWidth}
                // One video at a time: the post's own goes first.
                isActive={isActive && post.media.length === 0}
              />
            </View>
          )}
        </View>
      )}
      <Text style={{ fontSize: 13, color: theme.secondary }}>{formatDate(post.publishedAt)}</Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingTop: 14,
          borderTopWidth: 1,
          borderTopColor: theme.separator,
        }}
      >
        {postStats(post).map(({ value, label }) => (
          <View key={label} style={{ gap: 2 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>
              {formatCount(value)}
            </Text>
            <Text style={{ fontSize: 13, color: theme.secondary }}>{label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

type IconLineProps = { icon: "mappin.and.ellipse" | "music.note"; text: string; color: string };

const IconLine = ({ icon, text, color }: IconLineProps) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
    <SymbolView name={icon} size={14} tintColor={color} />
    <Text numberOfLines={1} style={{ flexShrink: 1, fontSize: 13, color }}>
      {text}
    </Text>
  </View>
);
