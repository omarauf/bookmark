import { createFileRoute } from "@tanstack/react-router";
import { AiTaggerPage } from "@/modules/ai-tagger/ai-tagger-page";

export const Route = createFileRoute("/_authenticated/ai-tagger/")({
  head: () => ({ meta: [{ title: "AI tagger" }] }),
  component: AiTaggerPage,
});
