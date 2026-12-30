import { Stack } from "expo-router";

import { stackOptions } from "@/theme";

export default function WatchLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Watch", headerLargeTitleEnabled: true }} />
    </Stack>
  );
}
