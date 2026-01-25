'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState, useRef } from 'react';
import { sendMessage } from '@/actions/social';
import { Send, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { format } from 'date-fns';

interface Message {
    id: string;
    content: string;
    sender_id: string;
    created_at: string;
    conversation_id: string;
}

interface ConversationClientProps {
    conversationId: string;
    initialMessages: Message[];
    currentUserId: string;
    otherUserName: string;
    otherUserAvatar: string | null;
}

export default function ConversationClient({
    conversationId,
    initialMessages,
    currentUserId,
    otherUserName,
    otherUserAvatar
}: ConversationClientProps) {
    const [messages, setMessages] = useState<Message[]>(initialMessages);
    const [input, setInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const supabase = createClient();
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    // Realtime Subscription
    useEffect(() => {
        const channel = supabase
            .channel(`conversation-${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${conversationId}`
                },
                async (payload) => {
                    const newMessage = payload.new as Message;
                    // Only add if not already present (optimistic updates might duplicate)
                    setMessages((prev) => {
                        if (prev.some(m => m.id === newMessage.id)) return prev;
                        return [...prev, newMessage];
                    });

                    // Mark as read immediately if I am viewing
                    if (newMessage.sender_id !== currentUserId) {
                        await supabase.rpc('mark_conversation_read', {
                            p_conversation_id: conversationId,
                            p_user_id: currentUserId
                        });
                    }

                    router.refresh();
                }
            )
            .subscribe();

        // Initial mark as read
        const markInitialRead = async () => {
            await supabase.rpc('mark_conversation_read', {
                p_conversation_id: conversationId,
                p_user_id: currentUserId
            });
            router.refresh();
        };
        markInitialRead();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [conversationId, supabase, router, currentUserId]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isSending) return;

        const content = input.trim();
        setInput(''); // Clear input immediately
        setIsSending(true);

        try {
            await sendMessage(conversationId, content);
            // We rely on Realtime to add it to the list, OR we could optimistically add it here.
            // For sending, usually Realtime is fast enough.
        } catch (error) {
            console.error('Failed to send', error);
            alert('Failed to send message');
        } finally {
            setIsSending(false);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 10);
        }
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="mb-4 pb-4 border-b border-white/10 flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white/10 flex items-center justify-center border border-white/10">
                    {otherUserAvatar ? (
                        <Image
                            src={otherUserAvatar}
                            alt={otherUserName}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <User className="w-5 h-5 text-white/50" />
                    )}
                </div>
                <h2 className="text-xl font-bold text-white">
                    <span className="text-primary">{otherUserName}</span>
                </h2>
            </div>

            {/* Messages List */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-4 p-4 rounded-xl bg-white/5 border border-white/5 mb-4 custom-scrollbar"
            >
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground py-10">
                        No messages yet. Say hi!
                    </div>
                )}
                {messages.map((msg) => {
                    const isMe = msg.sender_id === currentUserId;
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div
                                className={`max-w-[70%] px-4 py-2 rounded-xl text-sm md:text-base ${isMe
                                    ? 'bg-primary text-white rounded-br-none'
                                    : 'bg-white/10 text-white rounded-bl-none'
                                    }`}
                            >
                                {msg.content}
                                <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-white/70' : 'text-white/50'}`}>
                                    {format(new Date(msg.created_at), 'p')}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="flex gap-2">
                <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-white/30"
                    placeholder="Type a message..."
                    autoComplete="off"
                />
                <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    className="px-4 md:px-6 bg-primary text-white rounded-lg font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
}
