import {
  type AiTagFilter,
  AiTagResultStatusValues,
  type AiTagSettings,
  type AiTagSuggestion,
} from "@workspace/contracts/ai-tagger";
import { relations } from "drizzle-orm";
import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { IdentifiedEntityModel } from "@/core/db/helper/entity";
import { items } from "../item/schema";

/** One "tag these items" request from the dashboard. Counters enforce the per-run caps. */
export const aiTagRuns = pgTable("ai_tag_runs", {
  ...IdentifiedEntityModel,

  filter: jsonb().$type<AiTagFilter>().notNull(),
  settings: jsonb().$type<AiTagSettings>().notNull(),

  newTags: integer().notNull().default(0),
  newCollections: integer().notNull().default(0),

  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** One item inside a run, with what the model suggested for it. */
export const aiTagResults = pgTable(
  "ai_tag_results",
  {
    ...IdentifiedEntityModel,

    runId: uuid()
      .notNull()
      .references(() => aiTagRuns.id, { onDelete: "cascade" }),
    itemId: uuid()
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),

    status: text({ enum: AiTagResultStatusValues }).notNull().default("pending"),

    suggestion: jsonb().$type<AiTagSuggestion>(),
    confidence: doublePrecision(),

    // Summed over every model call for this item, retries included. Cost is estimated USD.
    inputTokens: integer().notNull().default(0),
    outputTokens: integer().notNull().default(0),
    cost: doublePrecision().notNull().default(0),

    error: text(),

    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    appliedAt: timestamp({ withTimezone: true }),
  },
  (t) => [index().on(t.runId), index().on(t.itemId)],
);

export const aiTagRunsRelations = relations(aiTagRuns, ({ many }) => ({
  results: many(aiTagResults),
}));

export const aiTagResultsRelations = relations(aiTagResults, ({ one }) => ({
  run: one(aiTagRuns, { fields: [aiTagResults.runId], references: [aiTagRuns.id] }),
  item: one(items, { fields: [aiTagResults.itemId], references: [items.id] }),
}));
