import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import ConversationClient from '@/components/conversation-client';

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) redirect('/login');

    // Fetch conversation details to get participants (for header)
    const { data: conversation } = await supabase
        .from('conversations')
        .select(`
            id,
            conversation_participants (user_id)
        `)
        .eq('id', id)
        .single();

    const otherParticipant = conversation?.conversation_participants.find((p: any) => p.user_id !== user.id);
    let otherName = 'User';
    let otherAvatar = null;

    if (otherParticipant) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, username, avatar_url')
            .eq('id', otherParticipant.user_id)
            .single();

        if (profile) {
            otherName = profile.full_name || profile.username || 'User';
            otherAvatar = profile.avatar_url;
        }
    }

    // Fetch messages
    const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });

    return (
        <>
            <Navbar />
            <main className="h-screen bg-transparent pt-24 pb-6 flex flex-col">
                <div className="mx-auto w-full max-w-4xl px-4 flex flex-col min-h-0 flex-1">
                    <ConversationClient
                        conversationId={id}
                        initialMessages={messages || []}
                        currentUserId={user.id}
                        otherUserName={otherName}
                        otherUserAvatar={otherAvatar}
                    />
                </div>
            </main>
        </>
    );
}
