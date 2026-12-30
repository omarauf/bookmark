import { router, Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { FlatList, Linking, Share, useWindowDimensions } from "react-native";

import { PostActions } from "@/components/post-actions";
import { PostPage } from "@/components/post-page";
import { type PostSource, postsFrom } from "@/data/queries";
import { removePost, useLibrary } from "@/data/store";
import type { Platform } from "@/data/types";

const websites: Record<Platform, string> = {
  instagram: "https://www.instagram.com",
  twitter: "https://x.com",
  tiktok: "https://www.tiktok.com",
};

export function PostScreen() {
  const { id, from = "feed" } = useLocalSearchParams<{ id: string; from?: PostSource }>();
  const library = useLibrary();
  const { width, height } = useWindowDimensions();

  // Fixed on open, so that untagging a post does not pull it out from under you.
  const [ids] = useState(() => {
    const listed = postsFrom(library, from).map((post) => post.id);
    return listed.includes(id) ? listed : [id];
  });
  const posts = ids.flatMap((postId) => library.posts.find((post) => post.id === postId) ?? []);
  const [currentId, setCurrentId] = useState(id);
  const current = posts.find((post) => post.id === currentId) ?? posts[0];
  if (!current) return null;

  const isImmersive = current.platform === "tiktok";
  const light = isImmersive ? "#ffffff" : undefined;
  const website = websites[current.platform];

  return (
    <>
      <FlatList
        data={posts}
        keyExtractor={(post) => post.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        initialScrollIndex={Math.max(posts.indexOf(current), 0)}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        windowSize={3}
        onMomentumScrollEnd={({ nativeEvent }) => {
          const next = posts[Math.round(nativeEvent.contentOffset.y / height)];
          if (next) setCurrentId(next.id);
        }}
        renderItem={({ item }) => (
          <PostPage post={item} width={width} height={height} isActive={item === current} />
        )}
      />
      <PostActions post={current} isImmersive={isImmersive} />
      {isImmersive && <StatusBar style="light" />}
      <Stack.Screen options={{ headerTintColor: light }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="arrow.up.right.square"
          tintColor={light}
          onPress={() => Linking.openURL(website)}
        />
        <Stack.Toolbar.Menu icon="ellipsis" tintColor={light}>
          <Stack.Toolbar.MenuAction
            icon="square.and.arrow.up"
            onPress={() => Share.share({ message: current.caption, url: website })}
          >
            Share
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="trash"
            destructive
            onPress={() => {
              router.back();
              removePost(current.id);
            }}
          >
            Remove
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );
}
