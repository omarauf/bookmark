import { AnimeSchemas } from "@workspace/contracts/views/anime";
import { and, count, desc, eq, ilike, isNull, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { protectedProcedure } from "@/lib/orpc";
import { items } from "@/modules/item/schema";
import { createSingleJob } from "@/modules/job/service";
import { mapItemToAnime } from "./mapper";
import { fetchAnimeItem, findAnimeItem, saveAnimeItem } from "./service";
import { parseAnimeId } from "./utils";

export const animeRouter = {
  list: protectedProcedure
    .input(AnimeSchemas.list.request)
    .output(AnimeSchemas.list.response)
    .handler(async ({ input }) => {
      const offset = (input.page - 1) * input.perPage;

      const { q, genre, year, minRating } = input;

      const conditions = and(
        eq(items.platform, "mal"),
        isNull(items.deletedAt),
        q ? ilike(items.caption, `%${q}%`) : undefined,
        genre ? sql`${items.metadata}->'genres' ? ${genre}` : undefined,
        year ? sql`${items.metadata}->>'startSeasonYear' = ${String(year)}` : undefined,
        minRating ? sql`(${items.metadata}->>'rating')::float >= ${minRating}` : undefined,
      );

      const orderBy = {
        rating: desc(sql`(${items.metadata}->>'rating')::float`),
        year: desc(sql`(${items.metadata}->>'startSeasonYear')::int`),
        addedAt: desc(items.addedAt),
      }[input.sortBy || "addedAt"];

      const [data, [{ totalCount }]] = await Promise.all([
        db.query.items.findMany({
          where: conditions,
          with: {
            collections: {
              with: {
                collection: { columns: { id: true, label: true, color: true } },
              },
            },
            tags: {
              with: { tag: { columns: { id: true, name: true, color: true } } },
            },
          },
          limit: input.perPage,
          offset,
          orderBy: [orderBy, desc(items.id)],
        }),
        db.select({ totalCount: count() }).from(items).where(conditions),
      ]);

      return {
        items: mapItemToAnime(data),
        total: totalCount,
        page: input.page,
        perPage: input.perPage,
        totalPages: Math.ceil(totalCount / input.perPage),
        hasNextPage: input.page < Math.ceil(totalCount / input.perPage),
        hasPreviousPage: input.page > 1,
      };
    }),

  genres: protectedProcedure.output(AnimeSchemas.genres.response).handler(async () => {
    const result = await db
      .select({
        genre: sql<string>`jsonb_array_elements_text(metadata->'genres')`,
      })
      .from(items)
      .where(and(eq(items.platform, "mal"), isNull(items.deletedAt)))
      .groupBy(sql`jsonb_array_elements_text(metadata->'genres')`);

    return result.map((row) => row.genre);
  }),

  add: protectedProcedure
    .input(AnimeSchemas.add.request)
    .output(AnimeSchemas.add.response)
    .errors({
      BAD_REQUEST: { message: "Enter a MyAnimeList anime URL or a numeric anime ID." },
      CONFLICT: { message: "Already in your library." },
      NOT_FOUND: { message: "This anime is unavailable on MyAnimeList." },
      BAD_GATEWAY: { message: "Couldn't fetch anime details. Try again." },
    })
    .handler(async ({ input: { source }, errors }) => {
      const animeId = parseAnimeId(source);
      if (!animeId) throw errors.BAD_REQUEST();
      if (await findAnimeItem(animeId)) throw errors.CONFLICT();

      const fetched = await fetchAnimeItem(animeId).catch((cause: unknown) => {
        throw errors.BAD_GATEWAY({ cause });
      });
      if (!fetched) throw errors.NOT_FOUND();

      const saved = await saveAnimeItem(fetched.item);
      if (!saved) throw errors.CONFLICT();
      return saved;
    }),

  sync: protectedProcedure.handler(async () => {
    const job = await createSingleJob({
      type: "anime_discover",
      status: "pending",
      payload: {},
    });

    return job;
  }),
};
