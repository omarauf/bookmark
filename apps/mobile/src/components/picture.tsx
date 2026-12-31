import { Image, type ImageProps } from "expo-image";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { fileUrl } from "@/data/config";
import { useTheme } from "@/theme";

type PictureProps = { path?: string } & Omit<ImageProps, "source" | "recyclingKey">;

/** A picture from storage or another site. Leaves a gray box when it is missing. */
export function Picture({ path, style, ...props }: PictureProps) {
  const theme = useTheme();
  const url = fileUrl(path);
  return (
    <Image
      contentFit="cover"
      transition={150}
      {...props}
      source={url}
      recyclingKey={url}
      style={[{ backgroundColor: theme.fill }, style]}
    />
  );
}

export function Avatar({ path, size = 40 }: { path?: string; size?: number }) {
  const theme = useTheme();
  const shape = { width: size, height: size, borderRadius: size / 2 };
  if (fileUrl(path)) return <Picture path={path} style={shape} />;
  return (
    <View
      style={[
        shape,
        { alignItems: "center", justifyContent: "center", backgroundColor: theme.fill },
      ]}
    >
      <SymbolView name="person.fill" size={size * 0.5} tintColor={theme.secondary} />
    </View>
  );
}
