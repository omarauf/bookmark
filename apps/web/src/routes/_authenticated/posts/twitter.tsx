import { createFileRoute } from "@tanstack/react-router";
import { PostSchemas } from "@workspace/contracts/views/post";
import z from "zod";
import { PostsPage } from "@/modules/post/posts-page";

export const Route = createFileRoute("/_authenticated/posts/twitter")({
  head: () => ({ meta: [{ title: "Twitter" }] }),
  component: PostsPage,
  validateSearch: PostSchemas.list.request.extend({
    platform: z.literal("twitter").optional().default("twitter"),
  }),
});
