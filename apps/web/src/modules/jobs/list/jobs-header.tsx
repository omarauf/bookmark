export function JobsHeader({ totalCount }: { totalCount: number | undefined }) {
  return (
    <header className="px-4 py-3">
      <h1 className="font-semibold text-lg">Jobs</h1>
      {totalCount !== undefined && (
        <p role="status" className="text-sm">
          {totalCount.toLocaleString()} jobs
        </p>
      )}
    </header>
  );
}
