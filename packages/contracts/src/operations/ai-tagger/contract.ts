import { z } from "zod";
import {
  BasePaginationQuerySchema,
  PaginationResultSchema,
} from "../../foundation/pagination-query";
import { AiTagFilterSchema, AiTagRunSchema, AiTagSettingsSchema } from "./dto";

export const AiTaggerSchemas = {
  count: {
    request: z.object({ filter: AiTagFilterSchema }),
    response: z.object({ total: z.number() }),
  },

  start: {
    request: z.object({ filter: AiTagFilterSchema, settings: AiTagSettingsSchema }),
    response: z.object({ runId: z.string(), total: z.number() }),
  },

  runs: {
    request: BasePaginationQuerySchema,
    response: PaginationResultSchema(AiTagRunSchema),
  },

  cancel: {
    request: z.object({ runId: z.uuid() }),
    response: z.object({ cancelled: z.number() }),
  },
};
