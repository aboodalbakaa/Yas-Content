import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default async function MessagesPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch conversations with basic participant IDs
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

    // Collect all unique other user IDs
    const otherUserIds = Array.from(new Set(
        conversations?.map(c => getOtherUserId(c)).filter(Boolean)
    ));

    // Fetch details for these users directly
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

    const myConversations = conversations?.map(convo => {
        const otherId = getOtherUserId(convo);
        const profile = profilesMap[otherId];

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
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white/10 flex items-center justify-center border border-white/10 shrink-0">
                                            {convo.otherUser.avatar ? (
                                                <Image
                                                    src={convo.otherUser.avatar}
                                                    alt={convo.otherUser.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <User className="w-6 h-6 text-white/50" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="font-bold text-white text-lg group-hover:text-primary transition-colors truncate">
                                                    {convo.otherUser.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                                    {formatDistanceToNow(new Date(convo.updated_at), { addSuffix: true })}
                                                </div>
                                            </div>
                                            <div className="text-sm text-muted-foreground truncate">
                                                Click to view conversation
                                            </div>
                                        </div>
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
