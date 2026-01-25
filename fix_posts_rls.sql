-- Add a dummy column to force schema cache update
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS _schema_refresh_hack text;
ALTER TABLE public.posts DROP COLUMN IF EXISTS _schema_refresh_hack;

-- Ensure RLS is enabled
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to prevent conflicts and ensure correctness
DROP POLICY IF EXISTS "Public can view posts" ON public.posts;
DROP POLICY IF EXISTS "Users can insert their own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can delete their own posts" ON public.posts;

-- Re-create Policies
CREATE POLICY "Public can view posts" 
ON public.posts FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own posts" 
ON public.posts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own posts" 
ON public.posts FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts" 
ON public.posts FOR DELETE 
USING (auth.uid() = user_id);

-- Verify columns just in case
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'posts';
