-- Check Publication Tables
select * from pg_publication_tables where pubname = 'supabase_realtime';

-- Check Policies on messages
select polname, cmd, qual, with_check 
from pg_policy 
where polrelid = 'messages'::regclass;

-- Check Replica Identity
select relname, relreplident 
from pg_class 
where relname = 'messages';
