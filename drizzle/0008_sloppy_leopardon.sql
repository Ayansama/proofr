CREATE TABLE "draft_previews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"founder_id" uuid NOT NULL,
	"subject" varchar(180) NOT NULL,
	"body" text NOT NULL,
	"provider" varchar(16) NOT NULL,
	"evidence_ids" jsonb NOT NULL,
	"evidence_facts" jsonb NOT NULL,
	"fingerprint" varchar(64) NOT NULL,
	"expected_updated_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "draft_previews" ADD CONSTRAINT "draft_previews_session_id_demo_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."demo_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "draft_previews" ADD CONSTRAINT "draft_previews_founder_id_founders_id_fk" FOREIGN KEY ("founder_id") REFERENCES "public"."founders"("id") ON DELETE cascade ON UPDATE no action;