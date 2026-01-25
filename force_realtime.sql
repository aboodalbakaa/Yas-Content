-- Ensure publication includes all relevant tables
alter publication supabase_realtime add table messages, conversations, conversation_participants;

-- Ensure Replica Identity Full (Best practice for Realtime to receive all columns)
alter table messages replica identity full;
