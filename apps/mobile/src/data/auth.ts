import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

import { apiUrl } from "./config";

export const authClient = createAuthClient({
  baseURL: apiUrl,
  plugins: [
    expoClient({
      scheme: "mobile",
      storagePrefix: "bookmark",
      cookiePrefix: "bookmark",
      storage: SecureStore,
    }),
  ],
});

export function useSession() {
  const { data, error, isPending, refetch } = authClient.useSession();
  return {
    email: data?.user.email,
    // An unreachable server is not a sign-out: keep the app open if there is a saved session.
    isSignedIn: data !== null || (error !== null && authClient.getCookie() !== ""),
    isPending,
    refetch,
  };
}
