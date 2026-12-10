import { z } from "zod";
import {
  BasePaginationQuerySchema,
  PaginationResultSchema,
} from "../../foundation/pagination-query";
import { ImdbSchema } from "./entity";
import { ImdbFilterSchema } from "./filter";

export const ImdbSchemas = {
  filter: ImdbFilterSchema,

  list: {
    request: BasePaginationQuerySchema.extend({
      ...ImdbFilterSchema.shape,
    }),
    response: PaginationResultSchema(ImdbSchema),
  },

  genres: {
    response: z.array(z.string()),
  },

  get: {
    request: z.object({ id: z.uuid() }),
    response: ImdbSchema,
  },

  add: {
    request: z.object({ source: z.string().trim().min(1).max(2048) }),
    response: z.object({ id: z.uuid() }),
  },
};

export type ImdbItem = z.infer<typeof ImdbSchema>;
export type ListImdb = z.infer<typeof ImdbSchemas.list.request>;
