-- Enable RLS
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 1. Conversation Visibility
-- A user can see a conversation if they are a participant.
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversations;
CREATE POLICY "Users can view their own conversations" ON conversations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM conversation_participants cp
            WHERE cp.conversation_id = id
            AND cp.user_id = auth.uid()
        )
    );

-- 2. Participant Visibility
-- A user can see ALL participants of a conversation if they are ALSO a participant.
-- CRITICAL: This allows fetching the "other user" in the conversation.
DROP POLICY IF EXISTS "Users can view participants of their conversations" ON conversation_participants;
CREATE POLICY "Users can view participants of their conversations" ON conversation_participants
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM conversation_participants cp_check
            WHERE cp_check.conversation_id = conversation_id
            AND cp_check.user_id = auth.uid()
        )
    );

-- 3. Message Visibility
-- A user can see messages if they are a participant of the conversation.
DROP POLICY IF EXISTS "Users can view messages of their conversations" ON messages;
CREATE POLICY "Users can view messages of their conversations" ON messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM conversation_participants cp
            WHERE cp.conversation_id = conversation_id
            AND cp.user_id = auth.uid()
        )
    );

-- 4. Insertion Policies (for sending messages/starting conversations)
DROP POLICY IF EXISTS "Users can insert conversations" ON conversations;
CREATE POLICY "Users can insert conversations" ON conversations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can insert participants" ON conversation_participants;
CREATE POLICY "Users can insert participants" ON conversation_participants FOR INSERT WITH CHECK (true); 
-- In real app, strictly validate that one of the participants is auth.uid()

DROP POLICY IF EXISTS "Users can insert messages" ON messages;
CREATE POLICY "Users can insert messages" ON messages FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
        SELECT 1 FROM conversation_participants cp
        WHERE cp.conversation_id = conversation_id
        AND cp.user_id = auth.uid()
    )
);
