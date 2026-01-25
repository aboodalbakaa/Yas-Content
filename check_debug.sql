select id, role from profiles;

select tgname, tgrelid::regclass, tgenabled 
from pg_trigger 
where tgname = 'update_conversation_timestamp_trigger';
