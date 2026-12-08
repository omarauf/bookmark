import { createFileRoute } from "@tanstack/react-router";
import { PostSchemas } from "@workspace/contracts/views/post";
import z from "zod";
import { PostsPage } from "@/modules/post/posts-page";

export const Route = createFileRoute("/_authenticated/posts/tiktok")({
  head: () => ({ meta: [{ title: "TikTok" }] }),
  component: PostsPage,
  validateSearch: PostSchemas.list.request.extend({
    platform: z.literal("tiktok").optional().default("tiktok"),
  }),
});
