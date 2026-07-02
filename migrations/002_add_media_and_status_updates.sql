-- Create consignment media table
CREATE TABLE IF NOT EXISTS "consignment_media" (
  "id" SERIAL PRIMARY KEY,
  "consignment_id" INTEGER NOT NULL REFERENCES "consignments" ("id") ON DELETE CASCADE,
  "media_type" VARCHAR(20) NOT NULL CHECK ("media_type" IN ('IMAGE', 'VIDEO')),
  "url" VARCHAR(2048) NOT NULL,
  "caption" TEXT,
  "is_visible" BOOLEAN NOT NULL DEFAULT TRUE,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_consignment_media_consignment_id" ON "consignment_media" ("consignment_id");
CREATE INDEX IF NOT EXISTS "idx_consignment_media_is_visible" ON "consignment_media" ("is_visible");

-- Add admin_user_id to consignment_status_updates
ALTER TABLE "consignment_status_updates ADD COLUMN IF NOT EXISTS "admin_user_id" INTEGER REFERENCES "users" ("id") ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS "idx_consignment_updates_admin_user_id" ON "consignment_status_updates" ("admin_user_id");

-- Add function to auto-update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for consignment_media if not exists
DO $$ BEGIN
  CREATE TRIGGER update_consignment_media_updated_at
    BEFORE UPDATE ON consignment_media
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
