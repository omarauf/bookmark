CREATE TABLE "ai_tag_results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"item_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"suggestion" jsonb,
	"confidence" double precision,
	"added_tag_ids" uuid[] DEFAULT '{}' NOT NULL,
	"created_tag_ids" uuid[] DEFAULT '{}' NOT NULL,
	"added_collection_ids" uuid[] DEFAULT '{}' NOT NULL,
	"created_collection_ids" uuid[] DEFAULT '{}' NOT NULL,
	"removed_collection_ids" uuid[] DEFAULT '{}' NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"applied_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "ai_tag_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"filter" jsonb NOT NULL,
	"settings" jsonb NOT NULL,
	"new_tags" integer DEFAULT 0 NOT NULL,
	"new_collections" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"undone_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "ai_tag_results" ADD CONSTRAINT "ai_tag_results_run_id_ai_tag_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."ai_tag_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_tag_results" ADD CONSTRAINT "ai_tag_results_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_tag_results_run_id_index" ON "ai_tag_results" USING btree ("run_id");--> statement-breakpoint
CREATE INDEX "ai_tag_results_item_id_index" ON "ai_tag_results" USING btree ("item_id");