import { createFileRoute } from "@tanstack/react-router";
import { PostsPage } from "@/modules/post/posts-page";

export const Route = createFileRoute("/_authenticated/posts/")({
  head: () => ({ meta: [{ title: "Posts" }] }),
  component: PostsPage,
});
