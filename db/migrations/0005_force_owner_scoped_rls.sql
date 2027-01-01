-- Apply after 0001, 0002, 0003 and 0004.
-- Force RLS even for the table owner. The trusted server sets
-- app.current_user_id transaction-locally after verifying the Neon Auth session.
-- Never expose NEON_DATABASE_URL to browser code or users.

BEGIN;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles','governorates','categories','category_attributes','listings',
    'job_details','listing_attribute_values','listing_images',
    'listing_contact_preferences','favorites','reports','listing_moderation_events'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

CREATE POLICY governorates_public_read ON public.governorates
  FOR SELECT USING (true);
CREATE POLICY categories_public_read ON public.categories
  FOR SELECT USING (is_active = true);
CREATE POLICY category_attributes_public_read ON public.category_attributes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.categories c
      WHERE c.slug = category_slug AND c.is_active = true
    )
  );

CREATE POLICY profiles_owner_access ON public.profiles
  FOR ALL
  USING (id = NULLIF(current_setting('app.current_user_id', true), ''))
  WITH CHECK (id = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY listings_read_public_or_owner ON public.listings
  FOR SELECT
  USING (
    status = 'published'
    OR owner_id = NULLIF(current_setting('app.current_user_id', true), '')
  );
CREATE POLICY listings_owner_insert_draft ON public.listings
  FOR INSERT
  WITH CHECK (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'draft'
  );
CREATE POLICY listings_owner_update_draft ON public.listings
  FOR UPDATE
  USING (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'draft'
  )
  WITH CHECK (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'draft'
  );
CREATE POLICY listings_owner_delete_draft ON public.listings
  FOR DELETE
  USING (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'draft'
  );

CREATE POLICY job_details_owner_or_public_read ON public.job_details
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND (
          l.status = 'published'
          OR l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        )
    )
  );
CREATE POLICY job_details_owner_draft_write ON public.job_details
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        AND l.status = 'draft'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        AND l.status = 'draft'
    )
  );

CREATE POLICY listing_attributes_owner_or_public_read ON public.listing_attribute_values
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND (
          l.status = 'published'
          OR l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        )
    )
  );
CREATE POLICY listing_attributes_owner_draft_write ON public.listing_attribute_values
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        AND l.status = 'draft'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id
        AND l.owner_id = NULLIF(current_setting('app.current_user_id', true), '')
        AND l.status = 'draft'
    )
  );

CREATE POLICY listing_images_owner_or_approved_read ON public.listing_images
  FOR SELECT
  USING (
    (moderation_status = 'approved' AND EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id AND l.status = 'published'
    ))
    OR owner_id = NULLIF(current_setting('app.current_user_id', true), '')
  );
CREATE POLICY listing_images_owner_draft_write ON public.listing_images
  FOR ALL
  USING (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id AND l.owner_id = listing_images.owner_id AND l.status = 'draft'
    )
  )
  WITH CHECK (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = listing_id AND l.owner_id = listing_images.owner_id AND l.status = 'draft'
    )
  );

CREATE POLICY contact_preferences_owner_only ON public.listing_contact_preferences
  FOR ALL
  USING (owner_id = NULLIF(current_setting('app.current_user_id', true), ''))
  WITH CHECK (owner_id = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY favorites_owner_only ON public.favorites
  FOR ALL
  USING (user_id = NULLIF(current_setting('app.current_user_id', true), ''))
  WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), ''));

CREATE POLICY reports_owner_read ON public.reports
  FOR SELECT
  USING (reporter_id = NULLIF(current_setting('app.current_user_id', true), ''));
CREATE POLICY reports_owner_insert ON public.reports
  FOR INSERT
  WITH CHECK (reporter_id = NULLIF(current_setting('app.current_user_id', true), ''));

-- Moderation events remain inaccessible to ordinary users until a dedicated
-- moderator/admin identity and audited moderation workflow are implemented.

COMMIT;
