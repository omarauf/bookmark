import { type CreateItem, ItemSchemas } from "@workspace/contracts/item";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { items } from "@/modules/item/schema";
import { youtubeClient } from "./integrations";
import { getYoutubeMetadata } from "./mapper";

export async function fetchYoutubeItem(videoId: string) {
  const [data, error] = await youtubeClient.getByVideoId(videoId, AbortSignal.timeout(15_000));
  if (!data) throw new Error(error ?? "YouTube returned no data");

  const video = data.items[0];
  if (!video) return;

  const item = ItemSchemas.create.parse({
    platform: "youtube",
    externalId: videoId,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    caption: video.snippet.title,
    kind: "video",
    metadata: getYoutubeMetadata(data),
  });

  return { item, video };
}

export function findYoutubeItem(videoId: string, database: Pick<typeof db, "query"> = db) {
  return database.query.items.findFirst({
    where: and(
      eq(items.platform, "youtube"),
      eq(items.externalId, videoId),
      isNull(items.deletedAt),
    ),
    columns: { id: true },
  });
}

// Manual adds and bookmark imports can discover the same video concurrently.
export async function saveYoutubeItem(item: CreateItem, sourceBookmarkId?: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${item.url}, 0))`);
    if (await findYoutubeItem(item.externalId, tx)) return;

    const [saved] = await tx.insert(items).values(item).returning({ id: items.id });
    if (sourceBookmarkId) {
      await tx
        .delete(items)
        .where(and(eq(items.id, sourceBookmarkId), eq(items.platform, "chrome")));
    }

    return saved;
  });
}
