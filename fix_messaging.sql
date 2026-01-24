-- Ensure defaults exist
ALTER TABLE conversations ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE conversations ALTER COLUMN created_at SET DEFAULT now();
ALTER TABLE conversations ALTER COLUMN updated_at SET DEFAULT now();

-- Verify Policies
DROP POLICY IF EXISTS "Users can insert conversations" ON conversations;
CREATE POLICY "Users can insert conversations" ON conversations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can insert participants" ON conversation_participants;
CREATE POLICY "Users can insert participants" ON conversation_participants FOR INSERT WITH CHECK (true);
