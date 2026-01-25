import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import MessagesList from '@/components/messages-list';

export default async function MessagesPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // 1. Fetch conversations with basic participant IDs
    const { data: conversations } = await supabase
        .from('conversations')
        .select(`
            id, 
            updated_at,
            conversation_participants (user_id)
        `)
        .order('updated_at', { ascending: false });

    // Helper to extract the "other" user ID
    const getOtherUserId = (convo: any) => {
        return convo.conversation_participants.find((p: any) => p.user_id !== user.id)?.user_id;
    };

    const conversationIds = conversations?.map(c => c.id) || [];

    // 2. Fetch UNREAD counts for these conversations
    // Only messages NOT sent by me, and read_at is null
    const { data: unreadData } = await supabase
        .from('messages')
        .select('conversation_id')
        .in('conversation_id', conversationIds)
        .neq('sender_id', user.id)
        .is('read_at', null);

    // Group counts
    const unreadCounts: Record<string, number> = {};
    unreadData?.forEach((msg: any) => {
        unreadCounts[msg.conversation_id] = (unreadCounts[msg.conversation_id] || 0) + 1;
    });

    // 3. Collect all unique other user IDs
    const otherUserIds = Array.from(new Set(
        conversations?.map(c => getOtherUserId(c)).filter(Boolean)
    ));

    // 4. Fetch details for these users directly
    let profilesMap: Record<string, any> = {};
    if (otherUserIds.length > 0) {
        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name, username, avatar_url')
            .in('id', otherUserIds);

        profiles?.forEach(p => {
            profilesMap[p.id] = p;
        });
    }

    // 5. Combine everything
    const myConversations = conversations?.map(convo => {
        const otherId = getOtherUserId(convo);
        const profile = profilesMap[otherId];
        const unread = unreadCounts[convo.id] || 0;

        return {
            ...convo,
            unreadCount: unread,
            otherUser: profile ? {
                name: profile.full_name || profile.username || 'User',
                avatar: profile.avatar_url
            } : { name: 'Unknown User', avatar: null }
        };
    }) || [];

    return (
        <>
            return (
            <>
                <Navbar />
                <main className="min-h-screen bg-background pt-24 pb-12">
                    <div className="mx-auto max-w-4xl px-4">
                        <h1 className="text-3xl font-bold text-white mb-8">Messages</h1>
                        <MessagesList initialConversations={myConversations} currentUserId={user.id} />
                    </div>
                </main>
            </>
            );
        </>
    );
}
