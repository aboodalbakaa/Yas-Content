-- Fix Applications Update RLS
-- Brands need permission to UPDATE applications (to accept/reject them) if they own the campaign.

DROP POLICY IF EXISTS "Brands can update applications for their campaigns" ON public.applications;

CREATE POLICY "Brands can update applications for their campaigns" 
ON public.applications FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.campaigns 
        WHERE campaigns.id = applications.campaign_id 
        AND campaigns.user_id = auth.uid()
    )
);

-- Note: Creators should typically NOT update applications (unless withdrawing, which is a delete or status change)
-- For now, we only enable Brands to update status.

-- Ensure the table has RLS enabled (prevent regression)
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload';
