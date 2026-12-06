CREATE TABLE "companies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(200) NOT NULL,
	"website" text NOT NULL,
	"sector" varchar(160) NOT NULL,
	"city" varchar(100),
	"description" text NOT NULL,
	"reason" text NOT NULL,
	"source_url" text NOT NULL,
	"checked_at" date NOT NULL,
	CONSTRAINT "companies_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "founders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" varchar(200) NOT NULL,
	"role" varchar(120) NOT NULL,
	"source_url" text NOT NULL,
	"checked_at" date NOT NULL,
	"email" varchar(320),
	"email_source_url" text,
	"email_status" varchar(32) DEFAULT 'not_found' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "founders" ADD CONSTRAINT "founders_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;