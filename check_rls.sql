SELECT
    schemaname,
    tablename,
    hasindexes,
    rowsecurity
FROM
    pg_tables
WHERE
    schemaname = 'public'
    AND tablename IN ('conversations', 'conversation_participants', 'messages');

select * from pg_policies where key in ('conversations', 'conversation_participants');
