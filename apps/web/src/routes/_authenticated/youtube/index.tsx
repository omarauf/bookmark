import { createFileRoute } from "@tanstack/react-router";
import { YoutubeSchemas } from "@workspace/contracts/views/youtube";
import { YoutubePage } from "@/modules/youtube/list/youtube-page";

export const Route = createFileRoute("/_authenticated/youtube/")({
  component: YoutubePage,
  validateSearch: YoutubeSchemas.list.request,
  head: () => ({ meta: [{ title: "Youtube" }] }),
});
