-- 1. Grant explicit permissions to ensure visibility
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- 2. Create a dummy view to force a DDL event (helps invalidate cache sometimes)
CREATE OR REPLACE VIEW public.schema_cache_buster AS SELECT now() as timestamp;
DROP VIEW public.schema_cache_buster;

-- 3. The official reload command
NOTIFY pgrst, 'reload';
