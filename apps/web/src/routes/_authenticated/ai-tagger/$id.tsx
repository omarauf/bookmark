import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/ai-tagger/$id")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/_authenticated/ai-tagger/$id"!</div>;
}
