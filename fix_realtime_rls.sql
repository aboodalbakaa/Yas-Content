-- 1. Enable Realtime for Messages (Critical for instant chat)
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime for table messages, conversations, conversation_participants;
commit;

-- 2. Robust RLS Fix
-- Re-create the helper function to ensure it is trusted
CREATE OR REPLACE FUNCTION get_my_conversation_ids()
RETURNS TABLE (conversation_id UUID) 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public
STABLE
AS $$
  -- Directly select conversation_ids where I am a participant
  -- Using SECURITY DEFINER allows this to run without recursion blocking
  SELECT conversation_id 
  FROM conversation_participants 
  WHERE user_id = auth.uid();
$$;

-- Reset Policies to be clean
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversations;
DROP POLICY IF EXISTS "Users can view participants of their conversations" ON conversation_participants;
DROP POLICY IF EXISTS "Users can view messages of their conversations" ON messages;

-- 3. Conversations Policy
CREATE POLICY "Users can view their own conversations" ON conversations
    FOR SELECT USING (
        id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );

-- 4. Participants Policy (Split for clarity)
-- Allow viewing SELF
CREATE POLICY "Users can view own participation" ON conversation_participants
    FOR SELECT USING (user_id = auth.uid());

-- Allow viewing OTHERS in my conversations
CREATE POLICY "Users can view others in conversations" ON conversation_participants
    FOR SELECT USING (
        conversation_id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );

-- 5. Messages Policy
CREATE POLICY "Users can view messages of their conversations" ON messages
    FOR SELECT USING (
        conversation_id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );
