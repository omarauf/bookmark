export function ProfilesHeader({ totalCount }: { totalCount: number | undefined }) {
  return (
    <header className="px-4 py-3">
      <h1 className="font-semibold text-lg">Profiles</h1>
      {totalCount !== undefined && (
        <p role="status" className="text-sm">
          {totalCount.toLocaleString()} profiles
        </p>
      )}
    </header>
  );
}
