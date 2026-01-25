-- Clean up duplicate policies and set a single authoritative one
DROP POLICY IF EXISTS "Brands can update application status" ON public.applications;
DROP POLICY IF EXISTS "Brands can update applications for their campaigns" ON public.applications;
DROP POLICY IF EXISTS "Brands update application status" ON public.applications;

CREATE POLICY "Brands can update applications"
ON public.applications FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM public.campaigns 
        WHERE campaigns.id = applications.campaign_id 
        AND campaigns.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.campaigns 
        WHERE campaigns.id = applications.campaign_id 
        AND campaigns.user_id = auth.uid()
    )
);
