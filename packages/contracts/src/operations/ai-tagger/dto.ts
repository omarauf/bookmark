import { z } from "zod";
import { KindEnum, PlatformEnum } from "../../foundation/platform";

/** OpenAI models offered for tagging runs, cheapest last. */
export const AiTagModelEnum = z.enum([
  "gpt-6.1-terra",
  "gpt-6-luna",
  "gpt-5.6-terra",
  "gpt-5.6-luna",
]);
export type AiTagModel = z.infer<typeof AiTagModelEnum>;

/** Which items a run picks, and in what order. */
export const AiTagFilterSchema = z.object({
  platforms: PlatformEnum.array().optional(),
  kinds: KindEnum.array().min(1).default(["post", "video"]),
  collectionIds: z.uuid().array().optional(),
  tagIds: z.uuid().array().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  untaggedOnly: z.boolean().default(false),
  skipAiTagged: z.boolean().default(true),
  sortBy: z.enum(["addedAt", "publishedAt", "rate", "likes", "views"]).default("addedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
export type AiTagFilter = z.infer<typeof AiTagFilterSchema>;

/** Per-run model choice and guardrails on how much new taxonomy the AI may create. */
export const AiTagSettingsSchema = z.object({
  model: AiTagModelEnum.default("gpt-6.1-terra"),
  count: z.number().int().min(1).max(1000).default(50),
  maxNewTags: z.number().int().min(0).max(100).default(20),
  maxNewCollections: z.number().int().min(0).max(20).default(5),
  instructions: z.string().max(2000).optional(),
});
export type AiTagSettings = z.infer<typeof AiTagSettingsSchema>;

const AiTagResultStatusEnum = z.enum(["pending", "applied", "failed", "cancelled"]);
type AiTagResultStatus = z.infer<typeof AiTagResultStatusEnum>;
export const AiTagResultStatusValues = AiTagResultStatusEnum.options as [
  AiTagResultStatus,
  ...AiTagResultStatus[],
];

/**
 * What the model must answer for one item. Paths use the collection tree's
 * ltree format (`food.recipes`). Nullable instead of optional so OpenAI strict
 * structured outputs accept the schema.
 */
export const AiTagSuggestionSchema = z.object({
  tags: z.string().array().max(5).describe("Tag names, existing or new, lowercase-dashed"),
  collections: z.string().array().max(3).describe("Paths of existing collections"),
  newCollection: z
    .object({
      parentPath: z.string().nullable().describe("Existing parent path, or null for top level"),
      label: z.string().describe("Human readable label"),
    })
    .nullable()
    .describe("At most one new collection when no existing one fits"),
  confidence: z.number().min(0).max(1),
  reason: z.string().describe("One short sentence"),
});
export type AiTagSuggestion = z.infer<typeof AiTagSuggestionSchema>;

export const AiTagRunSchema = z.object({
  id: z.string(),
  filter: AiTagFilterSchema,
  settings: AiTagSettingsSchema,
  total: z.number(),
  pending: z.number(),
  applied: z.number(),
  failed: z.number(),
  newTags: z.number(),
  newCollections: z.number(),
  inputTokens: z.number(),
  outputTokens: z.number(),
  /** Estimated USD, from list prices at the time of each call. */
  cost: z.number(),
  createdAt: z.date(),
});
export type AiTagRun = z.infer<typeof AiTagRunSchema>;
