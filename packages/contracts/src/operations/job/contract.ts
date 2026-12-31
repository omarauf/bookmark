import { z } from "zod";
import {
  BasePaginationQuerySchema,
  PaginationResultSchema,
} from "../../foundation/pagination-query";
import { JobLogSchema, JobSchema } from "./entity";
import { FinishedJobStatusEnum, JobStatusEnum, JobTypeEnum } from "./enum";

export const JobSchemas = {
  list: {
    request: BasePaginationQuerySchema.extend({
      type: JobTypeEnum.optional().catch(undefined),
      types: JobTypeEnum.array().optional().catch(undefined),
      status: JobStatusEnum.optional().catch(undefined),
      resourceType: z.string().optional().catch(undefined),
      resourceId: z.string().optional().catch(undefined),
    }),
    response: PaginationResultSchema(JobSchema),
  },

  get: {
    request: z.object({ id: z.uuid() }),
    response: JobSchema,
  },

  logs: {
    request: z.object({ jobId: z.uuid() }),
    response: JobLogSchema.array(),
  },

  retry: {
    request: z.object({ id: z.uuid() }),
    response: JobSchema,
  },

  cancel: {
    request: z.object({ id: z.uuid() }),
    response: JobSchema,
  },

  cancelAll: {
    request: z.void(),
    response: z.object({ cancelled: z.number().int().min(0) }),
  },

  delete: {
    request: z.object({
      types: JobTypeEnum.array(),
      statuses: FinishedJobStatusEnum.array(),
    }),
    response: z.object({ deleted: z.number().int().min(0) }),
  },

  reclaimStale: {
    request: z.object({ stalledMinutes: z.number().int().min(1).default(60) }).optional(),
    response: z.object({ reclaimed: z.number().int().min(0) }),
  },

  stats: {
    request: z.object({ types: JobTypeEnum.array().optional().catch(undefined) }).optional(),
    response: z.object({
      total: z.number().int(),
      pending: z.number().int(),
      processing: z.number().int(),
      completed: z.number().int(),
      failed: z.number().int(),
      cancelled: z.number().int(),
      retrying: z.number().int(),
      byType: z.record(JobTypeEnum, z.number()),
      byTypeAndStatus: z
        .object({ type: JobTypeEnum, status: JobStatusEnum, count: z.number().int() })
        .array(),
    }),
  },
};
