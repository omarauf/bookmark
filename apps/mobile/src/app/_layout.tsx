import { QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";

import { queryClient } from "@/data/api";
import { useSession } from "@/data/auth";
import { stackOptions, themes } from "@/theme";

// Stays up until the saved session is checked, so the sign-in screen does not flash by.
SplashScreen.preventAutoHideAsync();

export const unstable_settings = { anchor: "(tabs)" };

const sheet = {
  presentation: "formSheet",
  sheetGrabberVisible: true,
} as const;

export default function RootLayout() {
  const isDark = useColorScheme() === "dark";
  const { isSignedIn, isPending } = useSession();
  useEffect(() => {
    if (!isPending) SplashScreen.hide();
  }, [isPending]);

  const base = isDark ? DarkTheme : DefaultTheme;
  const { tint, background, text } = themes[isDark ? "dark" : "light"];

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        value={{ ...base, colors: { ...base.colors, primary: tint, background, text } }}
      >
        <Stack screenOptions={{ ...stackOptions, title: "" }}>
          <Stack.Protected guard={isSignedIn}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="post/[id]" />
            <Stack.Screen name="watch-item/[id]" />
            <Stack.Screen name="collection/[id]" />
            <Stack.Screen name="tag/[id]" />
            <Stack.Screen name="profile/[id]" />
            <Stack.Screen name="settings" options={{ title: "Settings" }} />
            <Stack.Screen
              name="filters"
              options={{ ...sheet, title: "Filters", sheetAllowedDetents: [0.8, 1] }}
            />
            <Stack.Screen
              name="choose-collection"
              options={{ ...sheet, title: "Collections", sheetAllowedDetents: [0.75, 1] }}
            />
            <Stack.Screen
              name="edit-collection"
              options={{ ...sheet, title: "New collection", sheetAllowedDetents: [0.6, 1] }}
            />
            <Stack.Screen
              name="download/[id]"
              options={{ ...sheet, title: "Download", sheetAllowedDetents: [0.6, 1] }}
            />
            <Stack.Screen
              name="organize/[id]"
              options={{ presentation: "modal", headerShown: false }}
            />
          </Stack.Protected>
          <Stack.Protected guard={!isSignedIn}>
            <Stack.Screen name="sign-in" options={{ headerShown: false, animation: "fade" }} />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
