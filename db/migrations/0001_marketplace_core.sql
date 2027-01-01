-- Cerca.tn initial marketplace schema.
-- Apply only to the dedicated Cerca Neon Free project after reviewing this migration.
-- RLS is enabled on every application table with no permissive policies yet:
-- application access remains closed until Managed Better Auth policies are added
-- and tested with anonymous, owner and moderator identities.

BEGIN;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY,
  display_name text NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 80),
  avatar_path text,
  preferred_language text NOT NULL DEFAULT 'ar' CHECK (preferred_language IN ('ar','fr','en')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.governorates (
  slug text PRIMARY KEY,
  name_ar text NOT NULL,
  name_fr text NOT NULL,
  sort_order smallint NOT NULL UNIQUE CHECK (sort_order BETWEEN 1 AND 24)
);

INSERT INTO public.governorates (slug,name_ar,name_fr,sort_order) VALUES
('tunis','تونس','Tunis',1),('ariana','أريانة','Ariana',2),
('ben-arous','بن عروس','Ben Arous',3),('manouba','منوبة','Manouba',4),
('nabeul','نابل','Nabeul',5),('zaghouan','زغوان','Zaghouan',6),
('bizerte','بنزرت','Bizerte',7),('beja','باجة','Béja',8),
('jendouba','جندوبة','Jendouba',9),('kef','الكاف','Le Kef',10),
('siliana','سليانة','Siliana',11),('sousse','سوسة','Sousse',12),
('monastir','المنستير','Monastir',13),('mahdia','المهدية','Mahdia',14),
('sfax','صفاقس','Sfax',15),('kairouan','القيروان','Kairouan',16),
('kasserine','القصرين','Kasserine',17),('sidi-bouzid','سيدي بوزيد','Sidi Bouzid',18),
('gabes','قابس','Gabès',19),('medenine','مدنين','Médenine',20),
('tataouine','تطاوين','Tataouine',21),('gafsa','قفصة','Gafsa',22),
('tozeur','توزر','Tozeur',23),('kebili','قبلي','Kébili',24)
ON CONFLICT (slug) DO UPDATE SET
  name_ar=EXCLUDED.name_ar, name_fr=EXCLUDED.name_fr, sort_order=EXCLUDED.sort_order;

CREATE TABLE IF NOT EXISTS public.categories (
  slug text PRIMARY KEY,
  parent_slug text REFERENCES public.categories(slug) ON DELETE RESTRICT,
  kind text CHECK (kind IN ('product','service','job')),
  name_ar text NOT NULL,
  name_fr text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.category_attributes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_slug text NOT NULL REFERENCES public.categories(slug) ON DELETE CASCADE,
  attribute_key text NOT NULL CHECK (attribute_key ~ '^[a-z][a-z0-9_]{0,63}$'),
  label_ar text NOT NULL,
  label_fr text NOT NULL,
  input_type text NOT NULL CHECK (input_type IN ('text','number','boolean','select','date')),
  required boolean NOT NULL DEFAULT false,
  filterable boolean NOT NULL DEFAULT false,
  searchable boolean NOT NULL DEFAULT false,
  options jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(options)='array'),
  validation jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(validation)='object'),
  schema_version integer NOT NULL DEFAULT 1 CHECK (schema_version > 0),
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE(category_slug,attribute_key)
);

CREATE TABLE IF NOT EXISTS public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  category_slug text NOT NULL REFERENCES public.categories(slug) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('product','service','job')),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 5 AND 80),
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 20 AND 5000),
  price_tnd numeric(12,2) CHECK (price_tnd IS NULL OR price_tnd >= 0),
  governorate_slug text NOT NULL REFERENCES public.governorates(slug),
  city text CHECK (city IS NULL OR char_length(city) <= 80),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','pending_review','published','paused','rejected','archived')),
  taxonomy_schema_version integer NOT NULL DEFAULT 1 CHECK (taxonomy_schema_version > 0),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS listings_public_search_idx
  ON public.listings (governorate_slug, category_slug, created_at DESC)
  WHERE status='published';
CREATE INDEX IF NOT EXISTS listings_owner_idx ON public.listings(owner_id,updated_at DESC);

CREATE TABLE IF NOT EXISTS public.job_details (
  listing_id uuid PRIMARY KEY REFERENCES public.listings(id) ON DELETE CASCADE,
  contract_type text NOT NULL CHECK (char_length(btrim(contract_type)) BETWEEN 1 AND 80),
  salary_min_tnd numeric(12,2) CHECK (salary_min_tnd IS NULL OR salary_min_tnd >= 0),
  salary_max_tnd numeric(12,2) CHECK (salary_max_tnd IS NULL OR salary_max_tnd >= 0),
  salary_period text CHECK (salary_period IN ('hour','day','week','month','year')),
  schedule text,
  experience_level text,
  application_instructions text,
  CHECK (salary_min_tnd IS NULL OR salary_max_tnd IS NULL OR salary_max_tnd >= salary_min_tnd)
);

CREATE TABLE IF NOT EXISTS public.listing_attribute_values (
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  attribute_id bigint NOT NULL REFERENCES public.category_attributes(id) ON DELETE RESTRICT,
  value jsonb NOT NULL,
  PRIMARY KEY(listing_id,attribute_id)
);

CREATE TABLE IF NOT EXISTS public.listing_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  object_path text NOT NULL UNIQUE,
  display_order smallint NOT NULL DEFAULT 0 CHECK (display_order BETWEEN 0 AND 19),
  moderation_status text NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.listing_contact_preferences (
  listing_id uuid PRIMARY KEY REFERENCES public.listings(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  internal_enabled boolean NOT NULL DEFAULT true,
  whatsapp_enabled boolean NOT NULL DEFAULT false,
  phone_call_enabled boolean NOT NULL DEFAULT false,
  public_phone_visible boolean NOT NULL DEFAULT false,
  private_phone text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT public_phone_visible OR phone_call_enabled)
);

CREATE TABLE IF NOT EXISTS public.favorites (
  user_id uuid NOT NULL,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id,listing_id)
);

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL CHECK (reason IN ('fraud','duplicate','misleading','prohibited','spam','other')),
  details text CHECK (details IS NULL OR char_length(details) <= 1000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','triaged','resolved','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS reports_one_active_reason_idx
  ON public.reports(reporter_id,listing_id,reason)
  WHERE status IN ('open','triaged');

CREATE TABLE IF NOT EXISTS public.listing_moderation_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL,
  actor_role text NOT NULL CHECK (actor_role IN ('moderator','administrator','system')),
  action text NOT NULL,
  previous_status text,
  next_status text,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles','governorates','categories','category_attributes','listings',
    'job_details','listing_attribute_values','listing_images',
    'listing_contact_preferences','favorites','reports','listing_moderation_events'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  END LOOP;
END $$;

COMMIT;
