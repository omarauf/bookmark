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
  undoneAt: timestamp({ withTimezone: true }),
});

/**
 * One item inside a run. Records exactly what was attached (and which ancestor
 * collection memberships were replaced) so a run can be undone.
 */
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

    addedTagIds: uuid().array().notNull().default([]),
    createdTagIds: uuid().array().notNull().default([]),
    addedCollectionIds: uuid().array().notNull().default([]),
    createdCollectionIds: uuid().array().notNull().default([]),
    removedCollectionIds: uuid().array().notNull().default([]),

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
