import { createFileRoute } from "@tanstack/react-router";
import { AssetFormPage } from "@/modules/assets/form/asset-form-page";

export const Route = createFileRoute("/_authenticated/assets/form")({
  head: () => ({ meta: [{ title: "Form Playground" }] }),
  component: AssetFormPage,
});
