import { ProfileSchemas } from "@workspace/contracts/views/profile";
import { and, asc, count, desc, eq, ilike, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { protectedProcedure } from "@/lib/orpc";
import { items } from "../item/schema";
import { relations } from "../relation/schema";
import { mapItemToProfile } from "./mapper";

// Columns of `relations` are written out by hand: inside `extras` Drizzle points every
// column reference at `items`.
const countRelations = (type: "created_by" | "tagged") =>
  sql<number>`(select count(*) from ${relations} r where r.to_item_id = ${items.id} and r.relation_type = ${type})`;

const withCounts = {
  postCount: countRelations("created_by").as("post_count"),
  tagCount: countRelations("tagged").as("tag_count"),
};

const withMarks = {
  collections: { columns: { collectionId: true } },
  tags: { columns: { tagId: true } },
} as const;

export const profileRouter = {
  list: protectedProcedure
    .input(ProfileSchemas.list.request)
    .output(ProfileSchemas.list.response)
    .handler(async ({ input }) => {
      const offset = (input.page - 1) * input.perPage;

      const filterExpression = and(
        eq(items.kind, "profile"),
        input.platform ? eq(items.platform, input.platform) : undefined,
        input.username
          ? ilike(sql`(${items.metadata}->>'username')`, `%${input.username}%`)
          : undefined,
      );

      const orderBy = {
        addedAt: items.addedAt,
        username: sql`(${items.metadata}->>'username')`,
        postCount: sql`post_count`,
        tagCount: sql`tag_count`,
      }[input.sortBy || "addedAt"];

      const [data, [{ totalCount }]] = await Promise.all([
        db.query.items.findMany({
          where: filterExpression,
          limit: input.perPage,
          offset: offset,
          with: withMarks,
          extras: withCounts,
          // The id keeps pages from overlapping when profiles tie, such as on post count.
          orderBy: [input.sortOrder === "asc" ? asc(orderBy) : desc(orderBy), desc(items.id)],
        }),

        db.select({ totalCount: count() }).from(items).where(filterExpression),
      ]);

      const mappedItems = data.map(mapItemToProfile);

      return {
        items: mappedItems,
        total: totalCount,
        page: input.page,
        perPage: input.perPage,
        totalPages: Math.ceil(totalCount / input.perPage),
        hasNextPage: input.page < Math.ceil(totalCount / input.perPage),
        hasPreviousPage: input.page > 1,
      };
    }),

  get: protectedProcedure
    .input(ProfileSchemas.get.request)
    .output(ProfileSchemas.get.response)
    .errors({ NOT_FOUND: { message: "Profile not found" } })
    .handler(async ({ input: { id }, errors }) => {
      const item = await db.query.items.findFirst({
        where: and(eq(items.id, id), eq(items.kind, "profile")),
        with: withMarks,
        extras: withCounts,
      });
      if (!item) throw errors.NOT_FOUND();

      return mapItemToProfile(item);
    }),
};
