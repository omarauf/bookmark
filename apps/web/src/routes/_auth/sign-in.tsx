import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignInPage } from "@/modules/auth/sign-in/sign-in-page";

export const Route = createFileRoute("/_auth/sign-in")({
  head: () => ({ meta: [{ title: "Sign In" }] }),
  beforeLoad: async ({ context: { session } }) => {
    if (session) throw redirect({ to: "/" });
  },
  component: SignInPage,
});
