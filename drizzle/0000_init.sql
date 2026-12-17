CREATE TYPE "public"."assignment_status" AS ENUM('invited', 'joined', 'declined', 'removed', 'completed');--> statement-breakpoint
CREATE TYPE "public"."attribution_status" AS ENUM('attributed', 'house', 'unattributed', 'needs_review');--> statement-breakpoint
CREATE TYPE "public"."brand_status" AS ENUM('prospect', 'active', 'paused', 'ended');--> statement-breakpoint
CREATE TYPE "public"."campaign_status" AS ENUM('draft', 'active', 'paused', 'ended');--> statement-breakpoint
CREATE TYPE "public"."kpi_source" AS ENUM('manual', 'csv', 'api', 'seed');--> statement-breakpoint
CREATE TYPE "public"."ledger_entry_type" AS ENUM('brand_commission', 'influencer_commission', 'yas_net');--> statement-breakpoint
CREATE TYPE "public"."ledger_party" AS ENUM('brand', 'yas', 'influencer');--> statement-breakpoint
CREATE TYPE "public"."ledger_status" AS ENUM('pending', 'approved', 'paid');--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('campaign_invite', 'campaign_update', 'submission_review', 'sale_attributed', 'payout_approved', 'payout_paid', 'system');--> statement-breakpoint
CREATE TYPE "public"."platform" AS ENUM('tiktok', 'instagram', 'youtube', 'snapchat', 'x', 'facebook', 'other');--> statement-breakpoint
CREATE TYPE "public"."sale_event_type" AS ENUM('sale', 'refund', 'cancel');--> statement-breakpoint
CREATE TYPE "public"."sale_source" AS ENUM('webhook', 'csv', 'manual', 'seed');--> statement-breakpoint
CREATE TYPE "public"."submission_status" AS ENUM('draft', 'submitted', 'changes_requested', 'approved', 'rejected', 'live');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'influencer');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" "user_role" DEFAULT 'influencer' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "brand_partners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"website" text,
	"logo_url" text,
	"contact_name" text,
	"contact_email" text,
	"status" "brand_status" DEFAULT 'active' NOT NULL,
	"currency" char(3) DEFAULT 'USD' NOT NULL,
	"default_yas_rate_bps" integer NOT NULL,
	"master_discount_code" text NOT NULL,
	"master_affiliate_url" text,
	"webhook_secret_version" integer DEFAULT 1 NOT NULL,
	"contract_starts_on" date,
	"contract_ends_on" date,
	"notes" text,
	"created_by_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "brand_partners_slug_unique" UNIQUE("slug"),
	CONSTRAINT "brand_rate_bps_chk" CHECK ("brand_partners"."default_yas_rate_bps" between 0 and 10000)
);
--> statement-breakpoint
CREATE TABLE "campaigns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_partner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"product_name" text NOT NULL,
	"product_url" text NOT NULL,
	"product_image_url" text,
	"brief" text NOT NULL,
	"key_messages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"dos" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"donts" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"platforms" "platform"[] NOT NULL,
	"status" "campaign_status" DEFAULT 'draft' NOT NULL,
	"currency" char(3) NOT NULL,
	"yas_rate_bps" integer NOT NULL,
	"influencer_split_bps" integer NOT NULL,
	"customer_discount_pct" integer NOT NULL,
	"master_discount_code" text NOT NULL,
	"destination_url_template" text NOT NULL,
	"hold_days" integer DEFAULT 30 NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_by_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "campaigns_slug_unique" UNIQUE("slug"),
	CONSTRAINT "campaign_rates_chk" CHECK ("campaigns"."yas_rate_bps" between 0 and 10000 and "campaigns"."influencer_split_bps" between 0 and 10000),
	CONSTRAINT "campaign_discount_chk" CHECK ("campaigns"."customer_discount_pct" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "campaign_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"campaign_id" uuid NOT NULL,
	"influencer_id" uuid NOT NULL,
	"status" "assignment_status" DEFAULT 'invited' NOT NULL,
	"influencer_split_bps_override" integer,
	"invited_by_id" text,
	"invited_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assignment_campaign_influencer_uq" UNIQUE("campaign_id","influencer_id")
);
--> statement-breakpoint
CREATE TABLE "influencer_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"assignment_id" uuid NOT NULL,
	"campaign_id" uuid NOT NULL,
	"influencer_id" uuid NOT NULL,
	"brand_partner_id" uuid NOT NULL,
	"master_discount_code" text NOT NULL,
	"yas_rate_bps" integer NOT NULL,
	"influencer_split_bps" integer NOT NULL,
	"customer_discount_pct" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"click_count" integer DEFAULT 0 NOT NULL,
	"provisioned_in_store_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "influencer_codes_assignment_id_unique" UNIQUE("assignment_id"),
	CONSTRAINT "influencer_code_format_chk" CHECK ("influencer_codes"."code" ~ '^[A-Z0-9-]{4,32}$')
);
--> statement-breakpoint
CREATE TABLE "influencer_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"display_name" text NOT NULL,
	"handle" text NOT NULL,
	"bio" text,
	"avatar_url" text,
	"country" char(2),
	"city" text,
	"languages" text[] DEFAULT '{}'::text[] NOT NULL,
	"niches" text[] DEFAULT '{}'::text[] NOT NULL,
	"primary_platform" "platform",
	"socials" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"total_followers" integer DEFAULT 0 NOT NULL,
	"avg_engagement_bps" integer DEFAULT 0 NOT NULL,
	"payout_email" text,
	"onboarding_completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "influencer_profiles_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "influencer_profiles_handle_unique" UNIQUE("handle")
);
--> statement-breakpoint
CREATE TABLE "link_clicks" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "link_clicks_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"code_id" uuid NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_hash" text NOT NULL,
	"user_agent" text,
	"referer" text,
	"counted_unique" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assignment_id" uuid NOT NULL,
	"campaign_id" uuid NOT NULL,
	"influencer_id" uuid NOT NULL,
	"platform" "platform" NOT NULL,
	"title" text,
	"script" text,
	"caption" text,
	"post_url" text,
	"media_url" text,
	"ai_generated" boolean DEFAULT false NOT NULL,
	"status" "submission_status" DEFAULT 'draft' NOT NULL,
	"review_note" text,
	"reviewed_by_id" text,
	"submitted_at" timestamp with time zone,
	"reviewed_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kpi_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"influencer_id" uuid NOT NULL,
	"campaign_id" uuid,
	"submission_id" uuid,
	"platform" "platform" NOT NULL,
	"captured_on" date NOT NULL,
	"followers" integer,
	"views" bigint DEFAULT 0 NOT NULL,
	"likes" integer DEFAULT 0 NOT NULL,
	"comments" integer DEFAULT 0 NOT NULL,
	"shares" integer DEFAULT 0 NOT NULL,
	"saves" integer DEFAULT 0 NOT NULL,
	"clicks" integer DEFAULT 0 NOT NULL,
	"source" "kpi_source" DEFAULT 'manual' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "kpi_snapshot_uq" UNIQUE NULLS NOT DISTINCT("influencer_id","platform","submission_id","captured_on")
);
--> statement-breakpoint
CREATE TABLE "sales_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_partner_id" uuid NOT NULL,
	"campaign_id" uuid,
	"influencer_code_id" uuid,
	"influencer_id" uuid,
	"parent_sale_event_id" uuid,
	"event_type" "sale_event_type" NOT NULL,
	"source" "sale_source" NOT NULL,
	"external_order_id" text NOT NULL,
	"external_event_id" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"currency" char(3) NOT NULL,
	"amount_minor" bigint NOT NULL,
	"gross_amount_minor" bigint,
	"discount_amount_minor" bigint,
	"discount_codes_raw" text[] DEFAULT '{}'::text[] NOT NULL,
	"matched_code" text,
	"attribution_status" "attribution_status" NOT NULL,
	"applied_yas_rate_bps" integer,
	"applied_split_bps" integer,
	"review_reason" text,
	"import_batch_id" text,
	"raw_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sales_event_idem_uq" UNIQUE("brand_partner_id","external_order_id","event_type","external_event_id"),
	CONSTRAINT "sales_amount_chk" CHECK ("sales_events"."amount_minor" >= 0)
);
--> statement-breakpoint
CREATE TABLE "payout_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sale_event_id" uuid NOT NULL,
	"brand_partner_id" uuid NOT NULL,
	"campaign_id" uuid,
	"influencer_id" uuid,
	"entry_type" "ledger_entry_type" NOT NULL,
	"from_party" "ledger_party" NOT NULL,
	"to_party" "ledger_party" NOT NULL,
	"amount_minor" bigint NOT NULL,
	"currency" char(3) NOT NULL,
	"status" "ledger_status" DEFAULT 'pending' NOT NULL,
	"eligible_at" timestamp with time zone NOT NULL,
	"approved_at" timestamp with time zone,
	"approved_by_id" text,
	"paid_at" timestamp with time zone,
	"paid_by_id" text,
	"payout_reference" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ledger_event_entry_uq" UNIQUE("sale_event_id","entry_type")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"type" "notification_type" NOT NULL,
	"title" text NOT NULL,
	"body" text,
	"href" text,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "brand_partners" ADD CONSTRAINT "brand_partners_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_brand_partner_id_brand_partners_id_fk" FOREIGN KEY ("brand_partner_id") REFERENCES "public"."brand_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaign_assignments" ADD CONSTRAINT "campaign_assignments_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaign_assignments" ADD CONSTRAINT "campaign_assignments_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "campaign_assignments" ADD CONSTRAINT "campaign_assignments_invited_by_id_users_id_fk" FOREIGN KEY ("invited_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influencer_codes" ADD CONSTRAINT "influencer_codes_assignment_id_campaign_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."campaign_assignments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influencer_codes" ADD CONSTRAINT "influencer_codes_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influencer_codes" ADD CONSTRAINT "influencer_codes_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influencer_codes" ADD CONSTRAINT "influencer_codes_brand_partner_id_brand_partners_id_fk" FOREIGN KEY ("brand_partner_id") REFERENCES "public"."brand_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "influencer_profiles" ADD CONSTRAINT "influencer_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "link_clicks" ADD CONSTRAINT "link_clicks_code_id_influencer_codes_id_fk" FOREIGN KEY ("code_id") REFERENCES "public"."influencer_codes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_submissions" ADD CONSTRAINT "content_submissions_assignment_id_campaign_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."campaign_assignments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_submissions" ADD CONSTRAINT "content_submissions_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_submissions" ADD CONSTRAINT "content_submissions_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_submissions" ADD CONSTRAINT "content_submissions_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kpi_snapshots" ADD CONSTRAINT "kpi_snapshots_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kpi_snapshots" ADD CONSTRAINT "kpi_snapshots_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "kpi_snapshots" ADD CONSTRAINT "kpi_snapshots_submission_id_content_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."content_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_events" ADD CONSTRAINT "sales_events_brand_partner_id_brand_partners_id_fk" FOREIGN KEY ("brand_partner_id") REFERENCES "public"."brand_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_events" ADD CONSTRAINT "sales_events_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_events" ADD CONSTRAINT "sales_events_influencer_code_id_influencer_codes_id_fk" FOREIGN KEY ("influencer_code_id") REFERENCES "public"."influencer_codes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_events" ADD CONSTRAINT "sales_events_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_events" ADD CONSTRAINT "sales_events_parent_sale_event_id_sales_events_id_fk" FOREIGN KEY ("parent_sale_event_id") REFERENCES "public"."sales_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_sale_event_id_sales_events_id_fk" FOREIGN KEY ("sale_event_id") REFERENCES "public"."sales_events"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_brand_partner_id_brand_partners_id_fk" FOREIGN KEY ("brand_partner_id") REFERENCES "public"."brand_partners"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_influencer_id_influencer_profiles_id_fk" FOREIGN KEY ("influencer_id") REFERENCES "public"."influencer_profiles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_approved_by_id_users_id_fk" FOREIGN KEY ("approved_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_ledger" ADD CONSTRAINT "payout_ledger_paid_by_id_users_id_fk" FOREIGN KEY ("paid_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "brand_partners_status_idx" ON "brand_partners" USING btree ("status");--> statement-breakpoint
CREATE INDEX "campaigns_brand_idx" ON "campaigns" USING btree ("brand_partner_id");--> statement-breakpoint
CREATE INDEX "campaigns_status_idx" ON "campaigns" USING btree ("status");--> statement-breakpoint
CREATE INDEX "assignments_influencer_status_idx" ON "campaign_assignments" USING btree ("influencer_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "influencer_codes_code_uq" ON "influencer_codes" USING btree ("code");--> statement-breakpoint
CREATE INDEX "influencer_codes_campaign_idx" ON "influencer_codes" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX "influencer_codes_influencer_idx" ON "influencer_codes" USING btree ("influencer_id");--> statement-breakpoint
CREATE INDEX "influencer_niches_gin" ON "influencer_profiles" USING gin ("niches");--> statement-breakpoint
CREATE INDEX "influencer_followers_idx" ON "influencer_profiles" USING btree ("total_followers");--> statement-breakpoint
CREATE INDEX "link_clicks_code_time_idx" ON "link_clicks" USING btree ("code_id","clicked_at");--> statement-breakpoint
CREATE INDEX "submissions_campaign_status_idx" ON "content_submissions" USING btree ("campaign_id","status");--> statement-breakpoint
CREATE INDEX "submissions_influencer_idx" ON "content_submissions" USING btree ("influencer_id");--> statement-breakpoint
CREATE INDEX "kpi_campaign_day_idx" ON "kpi_snapshots" USING btree ("campaign_id","captured_on");--> statement-breakpoint
CREATE INDEX "sales_campaign_time_idx" ON "sales_events" USING btree ("campaign_id","occurred_at");--> statement-breakpoint
CREATE INDEX "sales_influencer_time_idx" ON "sales_events" USING btree ("influencer_id","occurred_at");--> statement-breakpoint
CREATE INDEX "sales_order_idx" ON "sales_events" USING btree ("brand_partner_id","external_order_id");--> statement-breakpoint
CREATE INDEX "ledger_influencer_status_idx" ON "payout_ledger" USING btree ("influencer_id","status");--> statement-breakpoint
CREATE INDEX "ledger_brand_status_idx" ON "payout_ledger" USING btree ("brand_partner_id","status");--> statement-breakpoint
CREATE INDEX "ledger_campaign_idx" ON "payout_ledger" USING btree ("campaign_id");--> statement-breakpoint
CREATE INDEX "notifications_user_unread_idx" ON "notifications" USING btree ("user_id","read_at","created_at");