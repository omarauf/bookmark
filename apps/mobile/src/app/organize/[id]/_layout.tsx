import { Stack, useLocalSearchParams } from "expo-router";

import { OrganizeDraft } from "@/components/organize-draft";
import { stackOptions } from "@/theme";

export default function OrganizeLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrganizeDraft id={id}>
      <Stack screenOptions={stackOptions}>
        <Stack.Screen name="index" options={{ title: "Organize" }} />
        <Stack.Screen name="tags" options={{ title: "Tags" }} />
        <Stack.Screen name="collections" options={{ title: "Collections" }} />
      </Stack>
    </OrganizeDraft>
  );
}
