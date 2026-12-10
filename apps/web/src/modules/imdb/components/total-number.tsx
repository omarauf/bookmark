import { useImdbQuery } from "../hooks/use-imdb-query";

export function ImdbTotalNumber() {
  const query = useImdbQuery();
  const total = query.data?.pages[0]?.total;

  if (total === undefined) return null;

  return (
    <span className="text-muted-foreground text-sm">
      {total.toLocaleString()} {total === 1 ? "title" : "titles"}
    </span>
  );
}
