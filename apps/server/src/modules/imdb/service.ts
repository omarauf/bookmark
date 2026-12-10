import type { MovieMetadata, TvMetadata } from "@workspace/contracts/imdb";
import { type CreateItem, ItemSchemas } from "@workspace/contracts/item";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { items } from "@/modules/item/schema";
import { omdbClient } from "./integrations/omdb";
import type { ImdbDetails } from "./integrations/omdb/type";

export async function fetchImdbItem(imdbId: string) {
  const [data, error, reason] = await omdbClient.getByImdbId(imdbId, AbortSignal.timeout(15_000));
  if (reason === "not_found") return;
  if (!data) throw new Error(error ?? "OMDb returned no data");
  if (data.Type !== "movie" && data.Type !== "series") return;

  const metadata = imdbToItem(data);
  return ItemSchemas.create.parse({
    platform: "imdb",
    externalId: imdbId,
    url: `https://www.imdb.com/title/${imdbId}/`,
    caption: data.Title,
    kind: metadata.kind,
    metadata,
  });
}

export function findImdbItem(imdbId: string, database: Pick<typeof db, "query"> = db) {
  return database.query.items.findFirst({
    where: and(eq(items.platform, "imdb"), eq(items.externalId, imdbId), isNull(items.deletedAt)),
    columns: { id: true },
  });
}

// Manual adds and bookmark imports can fetch the same title concurrently.
export async function saveImdbItem(item: CreateItem, sourceBookmarkId?: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${item.url}, 0))`);
    if (await findImdbItem(item.externalId, tx)) return;

    const [saved] = await tx.insert(items).values(item).returning({ id: items.id });
    if (sourceBookmarkId) {
      await tx
        .delete(items)
        .where(and(eq(items.id, sourceBookmarkId), eq(items.platform, "chrome")));
    }

    return saved;
  });
}

function imdbToItem(imdbData: ImdbDetails): MovieMetadata | TvMetadata {
  const genres = imdbData.Genre.split(",").map((g) => g.trim());
  const directors = imdbData.Director.split(",").map((d) => d.trim());
  const writers = imdbData.Writer.split(",").map((w) => w.trim());
  const actors = imdbData.Actors.split(",").map((a) => a.trim());

  const votes = Number.parseInt(imdbData.imdbVotes.replace(/,/g, ""), 10) || 0;
  const rating = Number.parseFloat(imdbData.imdbRating);

  const boxOffice =
    imdbData.BoxOffice && imdbData.BoxOffice !== "N/A"
      ? Number.parseInt(imdbData.BoxOffice.replace(/[$,]/g, ""), 10)
      : undefined;

  const runtime = Number.parseInt(imdbData.Runtime.replace(" min", ""), 10) || 0;
  const year = Number.parseInt(imdbData.Year, 10) || 0;

  if (imdbData.Type === "movie") {
    return {
      platform: "imdb",
      rated: imdbData.Rated,
      runtime: runtime,
      kind: "movie",
      plot: imdbData.Plot,
      directors: directors,
      writers: writers,
      actors: actors,
      year: year,
      released: imdbData.Released,
      genres: genres,
      poster: imdbData.Poster,
      rating: rating || undefined,
      votes: votes,
      boxOffice: boxOffice || undefined,
    };
  }

  if (imdbData.Type === "series") {
    return {
      platform: "imdb",
      kind: "tv",
      plot: imdbData.Plot,
      directors: directors,
      writers: writers,
      actors: actors,
      year: year,
      released: imdbData.Released,
      genres: genres,
      poster: imdbData.Poster,
      rating: rating || undefined,
      votes: votes,
      runtime: runtime,
      seasons: Number.parseInt(imdbData.totalSeasons, 10) || 0,
    };
  }

  throw new Error(`Unsupported IMDb type: ${imdbData.Type}`);
}
