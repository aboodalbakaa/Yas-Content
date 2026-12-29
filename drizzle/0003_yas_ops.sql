CREATE TYPE "campaign_kind" AS ENUM('paid_ugc', 'seeding', 'event', 'affiliate');--> statement-breakpoint
CREATE TYPE "proof_status" AS ENUM('submitted', 'coordinator_ok', 'approved', 'needs_revision');--> statement-breakpoint
CREATE TYPE "desk_status" AS ENUM('pending', 'coordinator_ok', 'approved', 'needs_revision');--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "kind" "campaign_kind" DEFAULT 'affiliate' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "recap_token" text;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "event_city" text;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "event_starts_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "shipping_note" text;--> statement-breakpoint
UPDATE "campaigns" SET "recap_token" = md5("id"::text || random()::text || clock_timestamp()::text) WHERE "recap_token" IS NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "recap_token" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "campaigns_recap_token_uq" ON "campaigns" USING btree ("recap_token");--> statement-breakpoint
UPDATE "campaigns" SET "kind" = 'seeding', "shipping_note" = 'Ship the ritual kit to the creator after they join.' WHERE "slug" = 'sahajan-radiance-ritual';--> statement-breakpoint
UPDATE "campaigns" SET "kind" = 'paid_ugc' WHERE "slug" = 'bareminerals-original-foundation';--> statement-breakpoint
UPDATE "campaigns" SET "kind" = 'event', "event_city" = 'Toronto / GTA', "event_starts_at" = '2026-12-14T18:00:00Z' WHERE "slug" = 'reitmans-holiday-layers';--> statement-breakpoint
UPDATE "campaigns" SET "kind" = 'event', "event_city" = 'Montreal' WHERE "slug" = 'naan-kabob-ramadan-iftar';--> statement-breakpoint
UPDATE "campaigns" SET "kind" = 'seeding', "shipping_note" = 'Send the flavour pack to the creator hub address.' WHERE "slug" = 'fuze-iced-tea-flavour-tour';--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD COLUMN "hub" text DEFAULT 'Other' NOT NULL;--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD COLUMN "in_person" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD COLUMN "hst_registered" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD COLUMN "hst_number" text;--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD COLUMN "desk_status" "desk_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
UPDATE "influencer_profiles" SET "hub" = 'Toronto / GTA' WHERE "city" ILIKE 'Toronto%';--> statement-breakpoint
UPDATE "influencer_profiles" SET "hub" = 'Montreal' WHERE "city" ILIKE 'Montreal%';--> statement-breakpoint
UPDATE "influencer_profiles" SET "hub" = 'Vancouver' WHERE "city" ILIKE 'Vancouver%';--> statement-breakpoint
UPDATE "influencer_profiles" SET "desk_status" = 'approved' WHERE "onboarding_completed_at" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_assignments" ADD COLUMN "shipping_status" text;--> statement-breakpoint
ALTER TABLE "campaign_assignments" ADD COLUMN "checked_in" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE TABLE "deliverable_proofs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "assignment_id" uuid NOT NULL,
  "campaign_id" uuid NOT NULL,
  "influencer_id" uuid NOT NULL,
  "post_url" text NOT NULL,
  "platform" text NOT NULL,
  "views" integer,
  "saves" integer,
  "shares" integer,
  "likes" integer,
  "usage_rights" boolean DEFAULT false NOT NULL,
  "status" "proof_status" DEFAULT 'submitted' NOT NULL,
  "review_note" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
ALTER TABLE "deliverable_proofs" ADD CONSTRAINT "deliverable_proofs_assignment_id_campaign_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."campaign_assignments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliverable_proofs" ADD CONSTRAINT "deliverable_proofs_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliverable_proofs" ADD CONSTRAINT "deliverable_proofs_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "proofs_campaign_status_idx" ON "deliverable_proofs" USING btree ("campaign_id","status");