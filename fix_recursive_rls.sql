-- 1. Create Helper Function to break recursion
CREATE OR REPLACE FUNCTION get_my_conversation_ids()
RETURNS TABLE (conversation_id UUID) 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public
STABLE
AS $$
  SELECT conversation_id 
  FROM conversation_participants 
  WHERE user_id = auth.uid();
$$;

-- 2. Update Conversations Policy
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversations;
CREATE POLICY "Users can view their own conversations" ON conversations
    FOR SELECT USING (
        id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );

-- 3. Update Participants Policy
DROP POLICY IF EXISTS "Users can view participants of their conversations" ON conversation_participants;
CREATE POLICY "Users can view participants of their conversations" ON conversation_participants
    FOR SELECT USING (
        conversation_id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );

-- 4. Update Messages Policy
DROP POLICY IF EXISTS "Users can view messages of their conversations" ON messages;
CREATE POLICY "Users can view messages of their conversations" ON messages
    FOR SELECT USING (
        conversation_id IN (SELECT conversation_id FROM get_my_conversation_ids())
    );
