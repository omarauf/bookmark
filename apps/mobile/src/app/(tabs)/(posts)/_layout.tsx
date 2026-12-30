import { Stack } from "expo-router";

import { stackOptions } from "@/theme";

export default function PostsLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "All posts", headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
