-- 1. Check Trigger
select tgname, tgenabled, tgrelid::regclass 
from pg_trigger 
where tgname = 'update_conversation_timestamp_trigger';

-- 2. Check Publication
select * from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages';

-- 3. Check most recent conversation update
select id, updated_at from conversations order by updated_at desc limit 5;
