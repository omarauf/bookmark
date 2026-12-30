import { Stack } from "expo-router";

import { stackOptions } from "@/theme";

export default function LibraryLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Library" }} />
    </Stack>
  );
}
