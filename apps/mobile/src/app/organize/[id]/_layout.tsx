import { Stack } from "expo-router";

import { stackOptions } from "@/theme";

export default function OrganizeLayout() {
  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen name="index" options={{ title: "Organize" }} />
      <Stack.Screen name="tags" options={{ title: "Tags" }} />
      <Stack.Screen name="collections" options={{ title: "Collections" }} />
    </Stack>
  );
}
