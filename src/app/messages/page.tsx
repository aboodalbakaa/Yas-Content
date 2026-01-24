import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function MessagesPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch conversations with participant details
    const { data: conversations } = await supabase
        .from('conversations')
        .select(`
            id, 
            updated_at,
            conversation_participants (
                user_id,
                profiles (
                    full_name,
                    username,
                    avatar_url
                )
            )
        `)
        .order('updated_at', { ascending: false });

    // Filter to only my conversations (since RLS might return others if not strict, but my RLS is strict)
    // Actually, simply filtering by RLS is safer. But I need to filter the *display*.

    // Process conversations to find "the other person"
    const myConversations = conversations?.filter(c =>
        c.conversation_participants.some((p: any) => p.user_id === user.id)
    ).map(convo => {
        // Find participant that IS NOT me
        const otherParticipant = convo.conversation_participants.find((p: any) => p.user_id !== user.id);
        const profile = Array.isArray(otherParticipant?.profiles) ? otherParticipant?.profiles[0] : otherParticipant?.profiles;

        return {
            ...convo,
            otherUser: profile ? {
                name: profile.full_name || profile.username || 'User',
                avatar: profile.avatar_url
            } : { name: 'Unknown User', avatar: null }
        };
    });

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-4xl px-4">
                    <h1 className="text-3xl font-bold text-white mb-8">Messages</h1>

                    <div className="space-y-4">
                        {myConversations && myConversations.length > 0 ? (
                            myConversations.map((convo: any) => (
                                <Link
                                    key={convo.id}
                                    href={`/messages/${convo.id}`}
                                    className="block p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors group"
                                >
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="font-bold text-white text-lg group-hover:text-primary transition-colors">
                                            {convo.otherUser.name}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {new Date(convo.updated_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="text-sm text-muted-foreground truncate">
                                        Click to view conversation
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="text-center py-12 text-muted-foreground">
                                No conversations yet.
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
