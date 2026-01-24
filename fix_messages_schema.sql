-- Add created_by column to conversations if it doesn't exist
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'conversations' and column_name = 'created_by') then
        alter table conversations add column created_by uuid default auth.uid() references auth.users(id);
    end if;
end $$;

-- Drop existing policies to recreate them correctly
drop policy if exists "Users can view their conversations" on conversations;
drop policy if exists "Users can create conversations" on conversations; -- in case it was half-created

-- Create INSERT policy
create policy "Users can create conversations" on conversations
    for insert with check (auth.role() = 'authenticated');

-- Re-create SELECT policy to include created_by check
create policy "Users can view their conversations" on conversations
    for select using (
        auth.uid() = created_by 
        or 
        exists (
            select 1 from conversation_participants
            where conversation_participants.conversation_id = conversations.id
            and conversation_participants.user_id = auth.uid()
        )
    );
