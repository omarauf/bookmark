import { createORPCClient, ORPCError } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import type { AppRouterClient } from "server/route";

import { authClient } from "./auth";
import { apiUrl } from "./config";

const link = new RPCLink({
  url: `${apiUrl}/rpc`,
  headers: () => ({ cookie: authClient.getCookie() }),
  // The session cookie is sent by hand above. Native cookie handling would override it.
  fetch: (request, init) => fetch(request, { ...init, credentials: "omit" }),
});

export const client: AppRouterClient = createORPCClient(link);
export const orpc = createTanstackQueryUtils(client);

const isRejected = (error: Error) => error instanceof ORPCError && error.status < 500;

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      // Checks the session again, which opens the sign-in screen once it has expired.
      if (error instanceof ORPCError && error.status === 401) {
        authClient.$store.notify("$sessionSignal");
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => Alert.alert("That didn’t work", error.message),
  }),
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      retry: (count, error) => count < 2 && !isRejected(error),
    },
  },
});
