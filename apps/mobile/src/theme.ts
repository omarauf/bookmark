import { isLiquidGlassAvailable } from "expo-glass-effect";
import { useColorScheme } from "react-native";

const light = {
  tint: "#007595",
  onTint: "#ffffff",
  background: "#ffffff",
  card: "#ffffff",
  fill: "#ebebed",
  separator: "#e4e4e7",
  text: "#0a0a0a",
  secondary: "#666669",
  star: "#b45309",
  heart: "#e11d48",
};

const dark: typeof light = {
  tint: "#22c3e2",
  onTint: "#0a0a0a",
  background: "#0a0a0a",
  card: "#1b1b1d",
  fill: "#29292c",
  separator: "#2e2e31",
  text: "#fafafa",
  secondary: "#a1a1a6",
  star: "#fbbf24",
  heart: "#fb7185",
};

export type Theme = typeof light;
export const themes = { light, dark };

export const useTheme = () => (useColorScheme() === "dark" ? dark : light);

export const hasGlass = isLiquidGlassAvailable();

/** Bars scroll-edge blur on iOS 26 by themselves. Older versions need a blur or content shows through. */
export const stackOptions = {
  headerTransparent: true,
  headerBackButtonDisplayMode: "minimal",
  headerBlurEffect: hasGlass ? undefined : "systemMaterial",
} as const;
