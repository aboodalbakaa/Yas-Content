-- Function to update conversation timestamp
create or replace function public.update_conversation_timestamp()
returns trigger as $$
begin
  update public.conversations
  set updated_at = now()
  where id = new.conversation_id;
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists to avoid duplicates
drop trigger if exists on_message_insert_update_conversation on public.messages;

-- Create the trigger
create trigger on_message_insert_update_conversation
  after insert on public.messages
  for each row execute procedure public.update_conversation_timestamp();
