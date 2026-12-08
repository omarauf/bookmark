import { Toolbar } from "../components/toolbar";
export function LinksHeader({ totalCount }: { totalCount: number | undefined }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
      <div>
        <h1 className="font-semibold text-lg">Links</h1>
        {totalCount !== undefined && (
          <p role="status" className="text-sm">
            {totalCount.toLocaleString()} links
          </p>
        )}
      </div>
      <Toolbar />
    </header>
  );
}
