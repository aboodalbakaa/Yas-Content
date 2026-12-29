ALTER TABLE "campaigns" ADD COLUMN "open_enrollment" boolean DEFAULT true NOT NULL;
ALTER TABLE "brand_partners" ALTER COLUMN "currency" SET DEFAULT 'CAD';
