import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import { sendMessage } from '@/actions/social';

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
            conversation_participants (
                user_id,
                profiles (
                    full_name,
                    username
                )
            )
        `)
        .eq('id', id)
        .single();

    const otherParticipant = conversation?.conversation_participants.find((p: any) => p.user_id !== user.id);
    const profile = Array.isArray(otherParticipant?.profiles) ? otherParticipant?.profiles[0] : otherParticipant?.profiles;
    const otherName = profile?.full_name || profile?.username || 'User';

    // Fetch messages
    const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });

    async function send(formData: FormData) {
        'use server';
        const content = formData.get('content') as string;
        if (!content) return;
        await sendMessage(id, content);
    }

    return (
        <>
            <Navbar />
            <main className="h-screen bg-background pt-24 pb-6 flex flex-col">
                <div className="mx-auto w-full max-w-4xl px-4 flex flex-col min-h-0 flex-1">

                    {/* Header */}
                    <div className="mb-4 pb-4 border-b border-white/10">
                        <h2 className="text-xl font-bold text-white">
                            Conversation with <span className="text-primary">{otherName}</span>
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-xl bg-white/5 border border-white/5 mb-4">
                        {messages?.map((msg: any) => {
                            const isMe = msg.sender_id === user.id;
                            return (
                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] px-4 py-2 rounded-xl ${isMe ? 'bg-primary text-white' : 'bg-white/10 text-white'}`}>
                                        {msg.content}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <form action={send} className="flex gap-2">
                        <input
                            name="content"
                            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Type a message..."
                            autoComplete="off"
                        />
                        <button type="submit" className="px-6 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors">
                            Send
                        </button>
                    </form>
                </div>
            </main>
        </>
    );
}
