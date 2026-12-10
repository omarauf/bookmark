import type { AnimeMetadata } from "@workspace/contracts/anime";
import { type CreateItem, ItemSchemas } from "@workspace/contracts/item";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { items } from "@/modules/item/schema";
import { malClient } from "./integrations/mal";
import type { MalAnimeDetails } from "./integrations/mal/type";

export async function fetchAnimeItem(animeId: string) {
  const [data, error, status] = await malClient.getByAnimeId(animeId, AbortSignal.timeout(15_000));
  if (status === 404) return;
  if (!data) throw new Error(error ?? "MyAnimeList returned no data");

  const externalId = String(data.id);
  const item = ItemSchemas.create.parse({
    platform: "mal",
    externalId,
    url: `https://myanimelist.net/anime/${externalId}/`,
    caption: data.title,
    kind: "anime",
    metadata: malToItem(data),
  });

  return { item, mediaType: data.media_type };
}

export function findAnimeItem(animeId: string, database: Pick<typeof db, "query"> = db) {
  return database.query.items.findFirst({
    where: and(eq(items.platform, "mal"), eq(items.externalId, animeId), isNull(items.deletedAt)),
    columns: { id: true },
  });
}

// Manual adds and bookmark imports can fetch the same anime concurrently.
export async function saveAnimeItem(item: CreateItem, sourceBookmarkId?: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${item.url}, 0))`);
    if (await findAnimeItem(item.externalId, tx)) return;

    const [saved] = await tx.insert(items).values(item).returning({ id: items.id });
    if (sourceBookmarkId) {
      await tx
        .delete(items)
        .where(and(eq(items.id, sourceBookmarkId), eq(items.platform, "chrome")));
    }

    return saved;
  });
}

function malToItem(malData: MalAnimeDetails): AnimeMetadata {
  const genres = malData.genres?.map((g) => g.name) ?? [];
  const studios =
    malData.studios?.map((s) => s.name).filter((name): name is string => Boolean(name)) ?? [];

  return {
    platform: "mal",
    kind: "anime",
    synopsis: malData.synopsis ?? "",
    poster: malData.main_picture?.large ?? malData.main_picture?.medium ?? "",
    rating: malData.mean ?? undefined,
    rank: malData.rank ?? undefined,
    popularity: malData.popularity ?? undefined,
    numEpisodes: malData.num_episodes ?? undefined,
    genres,
    studios,
    source: malData.source ?? undefined,
    status: malData.status ?? undefined,
    mediaType: malData.media_type ?? undefined,
    startDate: malData.start_date ?? undefined,
    endDate: malData.end_date ?? undefined,
    startSeasonYear: malData.start_season?.year ?? undefined,
    startSeason: malData.start_season?.season ?? undefined,
    broadcastDay: malData.broadcast?.day_of_the_week ?? undefined,
    broadcastTime: malData.broadcast?.start_time ?? undefined,
    averageEpisodeDuration: malData.average_episode_duration ?? undefined,
    ratingLabel: malData.rating ?? undefined,
    numListUsers: malData.num_list_users ?? undefined,
    numScoringUsers: malData.num_scoring_users ?? undefined,
    nsfw: malData.nsfw ?? undefined,
    background: malData.background ?? undefined,
  };
}
