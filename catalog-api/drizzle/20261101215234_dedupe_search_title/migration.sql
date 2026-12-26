ALTER TABLE "movie" DROP COLUMN "search_title";--> statement-breakpoint
ALTER TABLE "movie" ADD COLUMN "search_title" text GENERATED ALWAYS AS (normalize_title(CASE WHEN lower(title) = lower(original_title) THEN title ELSE title || ' ' || original_title END)) STORED;--> statement-breakpoint
CREATE INDEX "movie_search_title_trgm_idx" ON "movie" USING gin ("search_title" gin_trgm_ops);