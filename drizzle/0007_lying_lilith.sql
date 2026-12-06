ALTER TABLE "draft_generation_events" DROP CONSTRAINT "draft_generation_events_session_id_demo_sessions_id_fk";
--> statement-breakpoint
ALTER TABLE "draft_generation_events" ALTER COLUMN "session_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "draft_generation_events" ADD CONSTRAINT "draft_generation_events_session_id_demo_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."demo_sessions"("id") ON DELETE set null ON UPDATE no action;