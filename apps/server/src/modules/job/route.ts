import type { JobType } from "@workspace/contracts/job";
import { FinishedJobStatusValues, JobSchemas, JobTypeValues } from "@workspace/contracts/job";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/core/db";
import { withPagination } from "@/core/db/helper/pagination";
import { protectedProcedure } from "@/lib/orpc";
import { replaceNullWithUndefined } from "@/utils/object";
import { jobRepo } from "./repo";
import { jobLogs, jobs } from "./schema";
import { reclaimStaleJobs } from "./worker/reclaimer";

export const jobRouter = {
  list: protectedProcedure
    .input(JobSchemas.list.request)
    .output(JobSchemas.list.response)
    .handler(async ({ input }) => {
      const { type, types, status, resourceType, resourceId } = input;

      const filters = and(
        types ? inArray(jobs.type, types) : undefined,
        type ? eq(jobs.type, type) : undefined,
        status ? eq(jobs.status, status) : undefined,
        resourceType ? eq(jobs.resourceType, resourceType) : undefined,
        resourceId ? eq(jobs.resourceId, resourceId) : undefined,
      );

      const dataQuery = db.select().from(jobs);
      const countQuery = db.select({ count: count() }).from(jobs);

      return await withPagination({
        dataQuery,
        countQuery,
        filters,
        page: input.page,
        perPage: input.perPage,
        orderByColumn: desc(jobs.createdAt),
      });
    }),

  get: protectedProcedure
    .input(JobSchemas.get.request)
    .output(JobSchemas.get.response)
    .errors({ NOT_FOUND: { message: "Job not found" } })
    .handler(async ({ input: { id }, errors }) => {
      const [job] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
      if (!job) throw errors.NOT_FOUND();

      return replaceNullWithUndefined(job);
    }),

  logs: protectedProcedure
    .input(JobSchemas.logs.request)
    .output(JobSchemas.logs.response)
    .handler(async ({ input: { jobId } }) => {
      const dataQuery = await db
        .select()
        .from(jobLogs)
        .where(eq(jobLogs.jobId, jobId))
        .orderBy(asc(jobLogs.createdAt));

      return dataQuery;
    }),

  retry: protectedProcedure
    .input(JobSchemas.retry.request)
    .output(JobSchemas.retry.response)
    .errors({
      NOT_FOUND: { message: "Job not found" },
      BAD_REQUEST: { message: "Job cannot be retried in its current state" },
      INTERNAL_ERROR: { message: "Failed to retry job" },
    })
    .handler(async ({ input: { id }, errors }) => {
      const job = await jobRepo.findById(id);
      if (!job) throw errors.NOT_FOUND();

      if (job.status !== "failed" && job.status !== "cancelled") {
        throw errors.BAD_REQUEST();
      }

      const updated = await jobRepo.update(id, {
        status: "pending",
        error: null,
        errorDetail: null,
        failedAt: null,
        retryAt: null,
      });

      if (!updated) throw errors.INTERNAL_ERROR();

      return replaceNullWithUndefined(updated);
    }),

  cancel: protectedProcedure
    .input(JobSchemas.cancel.request)
    .output(JobSchemas.cancel.response)
    .errors({
      NOT_FOUND: { message: "Job not found" },
      BAD_REQUEST: { message: "Job cannot be cancelled in its current state" },
    })
    .handler(async ({ input: { id }, errors }) => {
      const job = await jobRepo.findById(id);
      if (!job) throw errors.NOT_FOUND();

      const [updated] = await db
        .update(jobs)
        .set({ status: "cancelled", cancelledAt: new Date(), retryAt: null })
        .where(and(eq(jobs.id, id), inArray(jobs.status, ["pending", "processing", "retrying"])))
        .returning();

      if (!updated) throw errors.BAD_REQUEST();

      return replaceNullWithUndefined(updated);
    }),

  cancelAll: protectedProcedure
    .input(JobSchemas.cancelAll.request)
    .output(JobSchemas.cancelAll.response)
    .handler(async () => {
      const result = await db
        .update(jobs)
        .set({ status: "cancelled", cancelledAt: new Date(), retryAt: null })
        .where(inArray(jobs.status, ["pending", "processing", "retrying"]));

      return { cancelled: result.rowCount ?? 0 };
    }),

  delete: protectedProcedure
    .input(JobSchemas.delete.request)
    .output(JobSchemas.delete.response)
    .handler(async ({ input: { types, statuses } }) => {
      const result = await db
        .delete(jobs)
        .where(
          and(
            inArray(jobs.status, statuses.length ? statuses : FinishedJobStatusValues),
            types.length ? inArray(jobs.type, types) : undefined,
          ),
        );

      return { deleted: result.rowCount ?? 0 };
    }),

  reclaimStale: protectedProcedure
    .input(JobSchemas.reclaimStale.request)
    .output(JobSchemas.reclaimStale.response)
    .handler(async ({ input }) => {
      const reclaimed = await reclaimStaleJobs(input?.stalledMinutes);
      return { reclaimed };
    }),

  stats: protectedProcedure
    .input(JobSchemas.stats.request)
    .output(JobSchemas.stats.response)
    .handler(async ({ input }) => {
      const where = input?.types ? inArray(jobs.type, input.types) : undefined;

      const rows = await db
        .select({ type: jobs.type, status: jobs.status, count: count() })
        .from(jobs)
        .where(where)
        .groupBy(jobs.type, jobs.status);

      const byType = Object.fromEntries(JobTypeValues.map((type) => [type, 0]));

      const result = {
        total: 0,
        pending: 0,
        processing: 0,
        completed: 0,
        failed: 0,
        cancelled: 0,
        retrying: 0,
        byType: byType as Record<JobType, number>,
        byTypeAndStatus: rows,
      };

      for (const row of rows) {
        result.total += row.count;
        result[row.status] += row.count;
        result.byType[row.type] += row.count;
      }

      return result;
    }),
};
