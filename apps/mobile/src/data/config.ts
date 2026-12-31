import Constants from "expo-constants";

// Set while Metro serves the app: the address of the computer running Expo.
const devHost = Constants.expoConfig?.hostUri?.split(":")[0];

export const apiUrl =
  process.env.EXPO_PUBLIC_API_URL ?? (devHost ? `http://${devHost}:7000` : undefined);

if (!apiUrl) throw new Error("Set EXPO_PUBLIC_API_URL. See .env.example.");

/** Turns a storage key into a URL. Pictures that were never downloaded give undefined. */
export function fileUrl(path?: string) {
  if (!path || path === "N/A") return undefined;
  return path.startsWith("http") ? path : `${process.env.EXPO_PUBLIC_S3_URL}/${path}`;
}
