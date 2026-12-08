import { getRouteApi } from "@tanstack/react-router";
import { Main } from "@/layout/main";
import { LinkBrowserView } from "@/modules/link/browser";
import { LinksHeader } from "./table/links-header";
import { LinksTableContent } from "./table/links-table-content";
import { useLinks } from "./table/use-links";

const Route = getRouteApi("/_authenticated/links/");

export function LinksPage() {
  const view = Route.useSearch({ select: (s) => s.view });

  return (
    <Main layout="fixed" className="px-0" headerClassName="border-b">
      {view === "tree" && <LinkBrowserView />}

      {view === "table" && <LinksTableView />}
    </Main>
  );
}

function LinksTableView() {
  const query = useLinks();
  return (
    <>
      <LinksHeader totalCount={query.totalCount} />
      <LinksTableContent query={query} />
    </>
  );
}
