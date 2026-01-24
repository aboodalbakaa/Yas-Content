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

    // Fetch conversations
    const { data: conversations } = await supabase
        .from('conversations')
        .select(`
            id, 
            updated_at,
            conversation_participants!inner(user_id)
        `)
        .eq('conversation_participants.user_id', user.id)
        .order('updated_at', { ascending: false });

    // Helper to get "other user" details would be needed here
    // For MVP, just listing IDs is fine, or we improve the query to fetch profile data

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-4xl px-4">
                    <h1 className="text-3xl font-bold text-white mb-8">Messages</h1>

                    <div className="space-y-4">
                        {conversations && conversations.length > 0 ? (
                            conversations.map((convo: any) => (
                                <Link
                                    key={convo.id}
                                    href={`/messages/${convo.id}`}
                                    className="block p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
                                >
                                    <div className="font-medium text-white">Conversation {convo.id.slice(0, 8)}</div>
                                    <div className="text-sm text-muted-foreground">
                                        Last updated: {new Date(convo.updated_at).toLocaleDateString()}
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
