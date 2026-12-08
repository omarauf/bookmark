import { createFileRoute } from "@tanstack/react-router";
import { PostSchemas } from "@workspace/contracts/views/post";
import { InstagramVirtualPage } from "@/modules/post/playground/instagram-virtual-page";

export const Route = createFileRoute("/_authenticated/posts/instagram/virtual")({
  head: () => ({ meta: [{ title: "Instagram Virtual Feed" }] }),
  component: InstagramVirtualPage,
  validateSearch: PostSchemas.list.request,
});
