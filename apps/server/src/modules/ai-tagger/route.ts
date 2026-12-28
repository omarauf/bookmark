import { AiTaggerSchemas, type AiTagResultStatusValues } from "@workspace/contracts/ai-tagger";
import { and, count, desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { db } from "@/core/db";
import { withPagination } from "@/core/db/helper/pagination";
import { protectedProcedure } from "@/lib/orpc";
import { jobs } from "@/modules/job/schema";
import { items } from "../item/schema";
import { getPostOrderBy } from "../post/service/sort";
import { buildWhere } from "./query-filter";
import { aiTagResults, aiTagRuns } from "./schema";

export const aiTaggerRouter = {
  count: protectedProcedure
    .input(AiTaggerSchemas.count.request)
    .output(AiTaggerSchemas.count.response)
    .handler(async ({ input }) => {
      const where = buildWhere(input.filter);
      const [{ total }] = await db.select({ total: count() }).from(items).where(where);
      return { total };
    }),

  /** Snapshots the matching item ids into result rows and queues one job per item. */
  start: protectedProcedure
    .input(AiTaggerSchemas.start.request)
    .output(AiTaggerSchemas.start.response)
    .errors({ BAD_REQUEST: { message: "No items match this filter" } })
    .handler(async ({ input, errors }) => {
      const rows = await db.query.items.findMany({
        where: buildWhere(input.filter),
        limit: input.settings.count,
        orderBy: getPostOrderBy(input.filter),
        with: {
          media: true,
          tags: { with: { tag: true } },
          outgoing: {
            where: (r, { eq }) => eq(r.relationType, "created_by"),
            with: { toItem: true },
          },
        },
      });

      if (rows.length === 0) throw errors.BAD_REQUEST();

      const runId = await db.transaction(async (tx) => {
        const [run] = await tx
          .insert(aiTagRuns)
          .values({ filter: input.filter, settings: input.settings })
          .returning({ id: aiTagRuns.id });

        const results = await tx
          .insert(aiTagResults)
          .values(rows.map((row) => ({ runId: run.id, itemId: row.id })))
          .returning({ id: aiTagResults.id });

        await tx.insert(jobs).values(
          results.map((r) => ({
            type: "ai_tag_item" as const,
            resourceType: "ai_tag",
            resourceId: r.id,
            payload: { resultId: r.id },
            maxAttempts: 2,
          })),
        );

        return run.id;
      });

      return { runId, total: rows.length };
    }),

  runs: protectedProcedure
    .input(AiTaggerSchemas.runs.request)
    .output(AiTaggerSchemas.runs.response)
    .handler(async ({ input }) => {
      const countStatus = (status: (typeof AiTagResultStatusValues)[number]) =>
        sql<number>`count(*) filter (where ${aiTagResults.status} = ${status})`.mapWith(Number);

      const sumOf = (column: AnyPgColumn) =>
        sql<number>`coalesce(sum(${column}), 0)`.mapWith(Number);

      // One row per run with its result counts and usage; the left join keeps runs that have no results.
      const dataQuery = db
        .select({
          ...getTableColumns(aiTagRuns),
          total: count(aiTagResults.id),
          pending: countStatus("pending"),
          applied: countStatus("applied"),
          failed: countStatus("failed"),
          inputTokens: sumOf(aiTagResults.inputTokens),
          outputTokens: sumOf(aiTagResults.outputTokens),
          cost: sumOf(aiTagResults.cost),
        })
        .from(aiTagRuns)
        .leftJoin(aiTagResults, eq(aiTagResults.runId, aiTagRuns.id))
        .groupBy(aiTagRuns.id);

      return await withPagination({
        dataQuery,
        countQuery: db.select({ count: count() }).from(aiTagRuns),
        page: input.page,
        perPage: input.perPage,
        orderByColumn: desc(aiTagRuns.createdAt),
      });
    }),

  /** Stops the items still waiting. Applied tags stay, and an item already being processed finishes. */
  cancel: protectedProcedure
    .input(AiTaggerSchemas.cancel.request)
    .output(AiTaggerSchemas.cancel.response)
    .handler(async ({ input }) => {
      return await db.transaction(async (tx) => {
        const resultIds = tx
          .select({ id: sql<string>`${aiTagResults.id}::text` })
          .from(aiTagResults)
          .where(eq(aiTagResults.runId, input.runId));

        await tx
          .update(jobs)
          .set({ status: "cancelled", cancelledAt: new Date(), retryAt: null })
          .where(
            and(
              eq(jobs.type, "ai_tag_item"),
              inArray(jobs.status, ["pending", "retrying"]),
              inArray(jobs.resourceId, resultIds),
            ),
          );

        // The worker skips results that are no longer pending.
        const result = await tx
          .update(aiTagResults)
          .set({ status: "cancelled" })
          .where(and(eq(aiTagResults.runId, input.runId), eq(aiTagResults.status, "pending")));

        return { cancelled: result.rowCount ?? 0 };
      });
    }),
};
