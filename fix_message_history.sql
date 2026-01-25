-- One-time fix: Update all conversation timestamps to match their latest message
UPDATE conversations c
SET updated_at = (
  SELECT MAX(created_at)
  FROM messages m
  WHERE m.conversation_id = c.id
)
WHERE EXISTS (
  SELECT 1
  FROM messages m
  WHERE m.conversation_id = c.id
);
