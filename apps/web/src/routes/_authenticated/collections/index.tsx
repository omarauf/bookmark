import { createFileRoute } from "@tanstack/react-router";
import z from "zod";
import { CollectionsPage } from "@/modules/collections/list/collections-page";

export const Route = createFileRoute("/_authenticated/collections/")({
  head: () => ({ meta: [{ title: "Collections" }] }),
  component: CollectionsPage,
  validateSearch: z.object({
    view: z.enum(["tree", "table"]).optional().default("tree"),
    search: z.coerce.string().optional(),
  }),
});
