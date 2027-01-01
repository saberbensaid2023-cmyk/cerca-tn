-- Align application user identity columns with Neon Managed Better Auth IDs.
-- Better Auth user IDs are opaque strings, not guaranteed UUIDs.
-- Apply after 0001_marketplace_core.sql and 0002_seed_marketplace_categories.sql.
-- Existing UUID values remain losslessly represented as text.
BEGIN;

ALTER TABLE public.profiles
  ALTER COLUMN id TYPE text USING id::text,
  ADD CONSTRAINT profiles_id_nonempty CHECK (char_length(btrim(id)) BETWEEN 1 AND 128);

ALTER TABLE public.listings
  ALTER COLUMN owner_id TYPE text USING owner_id::text,
  ADD CONSTRAINT listings_owner_id_nonempty CHECK (char_length(btrim(owner_id)) BETWEEN 1 AND 128);

ALTER TABLE public.listing_images
  ALTER COLUMN owner_id TYPE text USING owner_id::text,
  ADD CONSTRAINT listing_images_owner_id_nonempty CHECK (char_length(btrim(owner_id)) BETWEEN 1 AND 128);

ALTER TABLE public.listing_contact_preferences
  ALTER COLUMN owner_id TYPE text USING owner_id::text,
  ADD CONSTRAINT listing_contact_owner_id_nonempty CHECK (char_length(btrim(owner_id)) BETWEEN 1 AND 128);

ALTER TABLE public.favorites
  ALTER COLUMN user_id TYPE text USING user_id::text,
  ADD CONSTRAINT favorites_user_id_nonempty CHECK (char_length(btrim(user_id)) BETWEEN 1 AND 128);

ALTER TABLE public.reports
  ALTER COLUMN reporter_id TYPE text USING reporter_id::text,
  ADD CONSTRAINT reports_reporter_id_nonempty CHECK (char_length(btrim(reporter_id)) BETWEEN 1 AND 128);

ALTER TABLE public.listing_moderation_events
  ALTER COLUMN actor_id TYPE text USING actor_id::text,
  ADD CONSTRAINT moderation_actor_id_nonempty CHECK (char_length(btrim(actor_id)) BETWEEN 1 AND 128);

COMMIT;
