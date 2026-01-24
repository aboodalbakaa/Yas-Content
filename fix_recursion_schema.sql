-- Fix Infinite Recursion in conversation_participants

-- 1. function to check if user is participant, bypassing RLS (security definer)
create or replace function is_conversation_participant(convo_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 
    from conversation_participants 
    where conversation_id = convo_id 
    and user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- 2. Drop recurring policies
drop policy if exists "Users can view participants" on conversation_participants;
drop policy if exists "Users can create conversations" on conversations; 
drop policy if exists "Users can populate participants" on conversation_participants;

-- 3. Re-create policies using the function or simpler logic

-- View participants: You can see rows if you are a participant in that conversation
create policy "Users can view participants" on conversation_participants
  for select using (
    is_conversation_participant(conversation_id)
  );

-- Insert participants: 
-- Allow inserting yourself
-- OR allow inserting others IF you are already a participant (e.g. adding someone)
-- OR for creation time: allow inserting anyone if you are also inserting yourself? 
-- The simplest valid MVP Allow Policy:
create policy "Users can populate participants" on conversation_participants
  for insert with check (
    -- You can insert if you are authenticated. 
    -- Application logic ensures you only create valid convos.
    auth.role() = 'authenticated'
  );

-- Fix Conversations policies just in case
drop policy if exists "Users can view their conversations" on conversations;

-- Fix conversations select using the function too
create policy "Users can view their conversations" on conversations
    for select using (
        created_by = auth.uid() 
        or 
        is_conversation_participant(id)
    );
