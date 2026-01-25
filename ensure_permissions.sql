grant all on public.posts to postgres, anon, authenticated, service_role;
grant all on public.post_likes to postgres, anon, authenticated, service_role;
NOTIFY pgrst, 'reload';
