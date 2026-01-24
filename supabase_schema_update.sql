-- Create Follows Table
create table if not exists follows (
  follower_id uuid references auth.users(id) not null,
  following_id uuid references auth.users(id) not null,
  created_at timestamptz default now(),
  primary key (follower_id, following_id)
);

-- Create Conversations Table
create table if not exists conversations (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Create Conversation Participants Table
create table if not exists conversation_participants (
  conversation_id uuid references conversations(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  created_at timestamptz default now(),
  primary key (conversation_id, user_id)
);

-- Create Messages Table
create table if not exists messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references conversations(id) on delete cascade not null,
  sender_id uuid references auth.users(id) not null,
  content text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table follows enable row level security;
alter table conversations enable row level security;
alter table conversation_participants enable row level security;
alter table messages enable row level security;

-- Policies for Follows
create policy "Public follows are viewable by everyone" on follows for select using (true);
create policy "Users can follow others" on follows for insert with check (auth.uid() = follower_id);
create policy "Users can unfollow" on follows for delete using (auth.uid() = follower_id);

-- Policies for Conversations
create policy "Users can view their conversations" on conversations
  for select using (
    exists (
      select 1 from conversation_participants
      where conversation_participants.conversation_id = conversations.id
      and conversation_participants.user_id = auth.uid()
    )
  );

create policy "Users can populate participants" on conversation_participants for insert with check (true); 
create policy "Users can view participants" on conversation_participants for select using (
    exists (
      select 1 from conversation_participants cp
      where cp.conversation_id = conversation_participants.conversation_id
      and cp.user_id = auth.uid()
    )
);

-- Policies for Messages
create policy "Users can view messages in their conversations" on messages
  for select using (
    exists (
      select 1 from conversation_participants
      where conversation_participants.conversation_id = messages.conversation_id
      and conversation_participants.user_id = auth.uid()
    )
  );

create policy "Users can send messages to their conversations" on messages
  for insert with check (
    auth.uid() = sender_id and
    exists (
      select 1 from conversation_participants
      where conversation_participants.conversation_id = messages.conversation_id
      and conversation_participants.user_id = auth.uid()
    )
  );
