import { createFileRoute } from "@tanstack/react-router";
import z from "zod";
import { TagsPage } from "@/modules/tags/tags-page";

export const Route = createFileRoute("/_authenticated/tags/")({
  head: () => ({ meta: [{ title: "Tags" }] }),
  component: TagsPage,
  validateSearch: z.object({
    search: z.string().optional(),
  }),
});
