import { z } from "zod";
import { ColorSchema } from "../../foundation/color";
import { CollectionSchema } from "./entity";

export const CollectionSchemas = {
  all: {
    request: z.object({ search: z.string().optional() }).optional(),
    response: CollectionSchema.extend({ count: z.number() }).array(),
  },

  options: {
    response: z
      .object({
        value: z.string(),
        label: z.string(),
        color: ColorSchema,
        parentId: z.string().nullable(),
        count: z.number(),
      })
      .array(),
  },

  list: {
    request: z.object({
      path: z.string().optional(),
      depth: z.number().int().positive().optional(),
      extraPath: z.string().optional(),
    }),
    response: z
      .object({
        id: z.uuid(),
        parentId: z.uuid().nullable(),
        color: ColorSchema,
        level: z.number(),
        slug: z.string(),
        label: z.string(),
        isLast: z.boolean(),
        path: z.string(),
        value: z.string(),
        createdAt: z.date(),
        updatedAt: z.date(),
      })
      .array(),
  },

  breadcrumb: {
    request: z.union([z.object({ id: z.uuid() }), z.object({ path: z.string() })]),
    response: z.object({ label: z.string(), path: z.string() }).array(),
  },

  get: {
    request: z.object({ id: z.uuid() }),
    response: CollectionSchema,
  },

  create: {
    request: CollectionSchema.omit({
      id: true,
      path: true,
      level: true,
      createdAt: true,
      updatedAt: true,
    }),
    response: z.void(),
  },

  update: {
    request: CollectionSchema.omit({ path: true, level: true, createdAt: true, updatedAt: true }),
    response: z.void(),
  },

  delete: {
    /**
     * Where the items go: an id moves them there, `null` only detaches them.
     * When omitted, the delete is refused if any items are attached.
     */
    request: z.object({ id: z.uuid(), moveTo: z.uuid().nullable().optional() }),
    response: z.void(),
  },
};

export type Collection = z.infer<typeof CollectionSchema>;
export type CollectionWithCount = Collection & { count: number };
export type CreateCollection = z.infer<typeof CollectionSchemas.create.request>;
export type UpdateCollection = z.infer<typeof CollectionSchemas.update.request>;

export type CollectionTree = CollectionWithCount & {
  children: CollectionTree[];
};

export type RichCollection = Collection & {
  isLast: boolean;
  value: string;
};
