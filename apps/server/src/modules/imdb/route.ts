import { ImdbSchemas } from "@workspace/contracts/views/imdb";
import { and, count, desc, eq, ilike, isNull, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { protectedProcedure } from "@/lib/orpc";
import { items } from "@/modules/item/schema";
import { createSingleJob } from "@/modules/job/service";
import { mapItemToImdb } from "./mapper";
import { fetchImdbItem, findImdbItem, saveImdbItem } from "./service";
import { parseImdbTitleId } from "./utils";

export const imdbRouter = {
  list: protectedProcedure
    .input(ImdbSchemas.list.request)
    .output(ImdbSchemas.list.response)
    .handler(async ({ input }) => {
      const offset = (input.page - 1) * input.perPage;

      const { kind, genre, year, minRating } = input;
      const q = input.q?.trim();

      const conditions = and(
        eq(items.platform, "imdb"),
        isNull(items.deletedAt),
        q ? ilike(items.caption, `%${q}%`) : undefined,
        kind ? sql`${items.metadata}->>'kind' = ${kind}` : undefined,
        genre ? sql`${items.metadata}->'genres' ? ${genre}` : undefined,
        year ? sql`${items.metadata}->>'year' = ${String(year)}` : undefined,
        minRating !== undefined
          ? sql`(${items.metadata}->>'rating')::float >= ${minRating}`
          : undefined,
      );

      const orderBy = {
        rating: desc(sql`(${items.metadata}->>'rating')::float`),
        year: desc(sql`(${items.metadata}->>'year')::int`),
        addedAt: desc(items.addedAt),
      }[input.sortBy || "addedAt"];

      const [data, [{ totalCount }]] = await Promise.all([
        // Data query (with Limit and Offset)
        db.query.items.findMany({
          where: conditions,
          with: {
            collections: {
              with: { collection: { columns: { id: true, label: true, color: true } } },
            },
            tags: { with: { tag: { columns: { id: true, name: true, color: true } } } },
          },
          limit: input.perPage,
          offset: offset,
          orderBy: [orderBy, desc(items.id)],
        }),

        // Count query
        db.select({ totalCount: count() }).from(items).where(conditions),
      ]);

      return {
        items: mapItemToImdb(data),
        total: totalCount,
        page: input.page,
        perPage: input.perPage,
        totalPages: Math.ceil(totalCount / input.perPage),
        hasNextPage: input.page < Math.ceil(totalCount / input.perPage),
        hasPreviousPage: input.page > 1,
      };
    }),

  genres: protectedProcedure.output(ImdbSchemas.genres.response).handler(async () => {
    const genre = sql<string>`jsonb_array_elements_text(${items.metadata}->'genres')`;
    const result = await db
      .selectDistinct({ genre })
      .from(items)
      .where(and(eq(items.platform, "imdb"), isNull(items.deletedAt)))
      .orderBy(genre);

    return result.map((row) => row.genre);
  }),

  add: protectedProcedure
    .input(ImdbSchemas.add.request)
    .output(ImdbSchemas.add.response)
    .errors({
      BAD_REQUEST: { message: "Enter an IMDb title URL or an ID starting with tt." },
      CONFLICT: { message: "Already in your library." },
      NOT_FOUND: { message: "No movie or TV series found for that IMDb ID." },
      BAD_GATEWAY: { message: "Couldn't fetch title details. Try again." },
    })
    .handler(async ({ input: { source }, errors }) => {
      const imdbId = parseImdbTitleId(source);
      if (!imdbId) throw errors.BAD_REQUEST();
      if (await findImdbItem(imdbId)) throw errors.CONFLICT();

      const item = await fetchImdbItem(imdbId).catch((cause: unknown) => {
        throw errors.BAD_GATEWAY({ cause });
      });
      if (!item) throw errors.NOT_FOUND();

      const saved = await saveImdbItem(item);
      if (!saved) throw errors.CONFLICT();
      return saved;
    }),

  sync: protectedProcedure.handler(async () => {
    const job = await createSingleJob({ type: "imdb_discover", status: "pending", payload: {} });

    return job;
  }),
};
