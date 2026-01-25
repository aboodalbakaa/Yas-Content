-- Create Campaigns Table if not exists (or ensure columns)
CREATE TABLE IF NOT EXISTS public.campaigns (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) NOT NULL, -- The brand who created it
    title text NOT NULL,
    description text,
    budget text, -- Can be a range "100-200"
    deadline timestamptz,
    requirements text,
    image_url text,
    brand_name text, -- Cache for display
    status text DEFAULT 'active' CHECK (status IN ('active', 'reviewing', 'closed', 'draft')),
    created_at timestamptz DEFAULT now()
);

-- Create Applications Table
CREATE TABLE IF NOT EXISTS public.applications (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE CASCADE,
    creator_id uuid REFERENCES auth.users(id) NOT NULL,
    cover_letter text,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at timestamptz DEFAULT now(),
    UNIQUE(campaign_id, creator_id)
);

-- RLS for Campaigns
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.campaigns TO postgres, anon, authenticated, service_role;

DROP POLICY IF EXISTS "Public can view active campaigns" ON public.campaigns;
CREATE POLICY "Public can view active campaigns" 
ON public.campaigns FOR SELECT USING (status != 'draft');

DROP POLICY IF EXISTS "Brands can insert campaigns" ON public.campaigns;
CREATE POLICY "Brands can insert campaigns" 
ON public.campaigns FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Brands can update their campaigns" ON public.campaigns;
CREATE POLICY "Brands can update their campaigns" 
ON public.campaigns FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Brands can delete their campaigns" ON public.campaigns;
CREATE POLICY "Brands can delete their campaigns" 
ON public.campaigns FOR DELETE USING (auth.uid() = user_id);

-- RLS for Applications
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.applications TO postgres, anon, authenticated, service_role;

DROP POLICY IF EXISTS "Creators can insert applications" ON public.applications;
CREATE POLICY "Creators can insert applications" 
ON public.applications FOR INSERT WITH CHECK (auth.uid() = creator_id);

DROP POLICY IF EXISTS "Creators can view their own applications" ON public.applications;
CREATE POLICY "Creators can view their own applications" 
ON public.applications FOR SELECT USING (auth.uid() = creator_id);

DROP POLICY IF EXISTS "Brands can view applications for their campaigns" ON public.applications;
CREATE POLICY "Brands can view applications for their campaigns" 
ON public.applications FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.campaigns 
        WHERE campaigns.id = applications.campaign_id 
        AND campaigns.user_id = auth.uid()
    )
);

-- Force Refresh
NOTIFY pgrst, 'reload';
