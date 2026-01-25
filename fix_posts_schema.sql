-- Create posts table (replacing JSONB array)
create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text check (type in ('image', 'video')) not null,
  url text not null,
  thumbnail text, -- for videos
  description text,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.posts enable row level security;

-- Policies for posts
create policy "Posts are viewable by everyone" 
  on public.posts for select 
  using (true);

create policy "Users can insert their own posts" 
  on public.posts for insert 
  with check (auth.uid() = user_id);

create policy "Users can update their own posts" 
  on public.posts for update 
  using (auth.uid() = user_id);

create policy "Users can delete their own posts" 
  on public.posts for delete 
  using (auth.uid() = user_id);

-- Create post_likes table
create table if not exists public.post_likes (
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (post_id, user_id)
);

-- Enable RLS
alter table public.post_likes enable row level security;

-- Policies for post_likes
create policy "Likes are viewable by everyone" 
  on public.post_likes for select 
  using (true);

create policy "Users can manage their own likes" 
  on public.post_likes for all 
  using (auth.uid() = user_id);


-- MIGRATION: Move existing JSONB portfolio items to posts table
do $$
declare
  r record;
  item jsonb;
begin
  for r in select id, portfolio_items from public.profiles where portfolio_items is not null loop
    for item in select * from jsonb_array_elements(r.portfolio_items) loop
      insert into public.posts (user_id, type, url, thumbnail, description, created_at)
      values (
        r.id, 
        item->>'type', 
        item->>'url', 
        item->>'thumbnail', 
        item->>'description', -- Assuming it might exist, or null
        now()
      );
    end loop;
  end loop;
end $$;
