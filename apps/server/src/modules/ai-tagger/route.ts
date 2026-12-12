import { AiTaggerSchemas, type AiTagResultStatusValues } from "@workspace/contracts/ai-tagger";
import { and, count, desc, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { db } from "@/core/db";
import { withPagination } from "@/core/db/helper/pagination";
import { protectedProcedure } from "@/lib/orpc";
import { jobs } from "@/modules/job/schema";
import { undoRun } from "./apply";
import { aiTagResults, aiTagRuns } from "./schema";
import { countItems, selectItems } from "./select";

export const aiTaggerRouter = {
  // TODO: find better name
  count: protectedProcedure
    .input(AiTaggerSchemas.count.request)
    .output(AiTaggerSchemas.count.response)
    .handler(async ({ input }) => {
      const total = await countItems(input.filter);
      return { total };
    }),

  /** Snapshots the matching item ids into result rows and queues one job per item. */
  start: protectedProcedure
    .input(AiTaggerSchemas.start.request)
    .output(AiTaggerSchemas.start.response)
    .errors({ BAD_REQUEST: { message: "No items match this filter" } })
    .handler(async ({ input, errors }) => {
      const { rows } = await selectItems(input.filter, input.settings.count);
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

      // One row per run with its result counts; the left join keeps runs that have no results.
      const dataQuery = db
        .select({
          ...getTableColumns(aiTagRuns),
          total: count(aiTagResults.id),
          pending: countStatus("pending"),
          applied: countStatus("applied"),
          failed: countStatus("failed"),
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

  undo: protectedProcedure
    .input(AiTaggerSchemas.undo.request)
    .output(AiTaggerSchemas.undo.response)
    .handler(async ({ input }) => {
      const resultIds = db
        .select({ id: aiTagResults.id })
        .from(aiTagResults)
        .where(eq(aiTagResults.runId, input.runId));

      // Stop queued work first so nothing gets applied after the undo.
      await db
        .update(jobs)
        .set({ status: "cancelled", cancelledAt: new Date(), retryAt: null })
        .where(
          and(
            eq(jobs.type, "ai_tag_item"),
            inArray(jobs.status, ["pending", "retrying"]),
            inArray(jobs.resourceId, resultIds),
          ),
        );

      return { undone: await undoRun(input.runId) };
    }),
};
