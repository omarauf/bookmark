import { createFileRoute } from "@tanstack/react-router";
import z from "zod";
import { FileManagerPage } from "@/modules/file-manager/browser/file-manager-page";

export const Route = createFileRoute("/_authenticated/file-manager/")({
  head: () => ({ meta: [{ title: "File Manager" }] }),
  validateSearch: z.object({
    folderId: z.string().optional(),
  }),
  component: FileManagerPage,
});
