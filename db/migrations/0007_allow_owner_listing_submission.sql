-- Allow an owner to submit their own private draft into the moderation queue.
-- This does not grant publishing rights; only a future trusted moderator workflow
-- may move pending_review listings to published.
BEGIN;

CREATE POLICY listings_owner_submit_for_review ON public.listings
  FOR UPDATE
  USING (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'draft'
  )
  WITH CHECK (
    owner_id = NULLIF(current_setting('app.current_user_id', true), '')
    AND status = 'pending_review'
  );

COMMIT;
