import { Button, ContentUnavailableView, ProgressView } from "@expo/ui/swift-ui";

type LoadStateProps = {
  query: { isPending: boolean; error: Error | null; refetch: () => unknown };
  /** Shown once loaded, for when there is nothing in it. */
  empty: React.ReactElement;
};

/** Stands in for a list without rows: still loading, failed or empty. */
export function LoadState({ query, empty }: LoadStateProps) {
  if (query.isPending) return <ProgressView />;
  if (!query.error) return empty;
  return (
    <ContentUnavailableView
      title="Couldn’t load this"
      systemImage="exclamationmark.triangle"
      description={query.error.message}
      actions={<Button label="Try again" onPress={() => query.refetch()} />}
    />
  );
}
