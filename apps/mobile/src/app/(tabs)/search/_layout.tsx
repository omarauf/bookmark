import { Stack } from "expo-router";

import { stackOptions } from "@/theme";

export default function SearchLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Search" }} />
    </Stack>
  );
}
