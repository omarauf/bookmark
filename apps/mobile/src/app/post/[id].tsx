import { useInfiniteQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { FlatList, Linking, Share, useWindowDimensions } from "react-native";

import { PostActions } from "@/components/post-actions";
import { PostPage } from "@/components/post-page";
import { useCollections } from "@/data/collections";
import { type PostSource, postInput, postList } from "@/data/lists";
import { useStore } from "@/data/store";
import { usePages } from "@/hooks/use-pages";

export default function PostScreen() {
  const { id, from = "feed" } = useLocalSearchParams<{ id: string; from?: PostSource }>();
  const { filters } = useStore();
  const { collections } = useCollections();
  const { width, height } = useWindowDimensions();

  const query = useInfiniteQuery({
    ...postList(postInput(from, filters, collections)),
    // Continues the grid's list. A refetch here could move posts out from under you.
    refetchOnMount: false,
  });
  const { items: posts, listProps } = usePages(query);
  const [currentId, setCurrentId] = useState(id);
  const current = posts.find((post) => post.id === currentId) ?? posts[0];
  if (!current) return null;

  const isImmersive = current.platform === "tiktok";
  const light = isImmersive ? "#ffffff" : undefined;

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
        onEndReached={listProps.onEndReached}
        onEndReachedThreshold={3}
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
          onPress={() => Linking.openURL(current.url)}
        />
        <Stack.Toolbar.Button
          icon="square.and.arrow.up"
          tintColor={light}
          onPress={() => Share.share({ url: current.url })}
        />
      </Stack.Toolbar>
    </>
  );
}
