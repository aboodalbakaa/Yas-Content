'use client';

import { createClient } from '@/utils/supabase/client';
import Link from 'next/link';
import Image from 'next/image';
import { User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface ConversationItem {
    id: string;
    updated_at: string;
    unreadCount: number;
    otherUser: {
        name: string;
        avatar: string | null;
    };
    conversation_participants?: { user_id: string }[];
}

export default function MessagesList({
    initialConversations,
    currentUserId
}: {
    initialConversations: ConversationItem[],
    currentUserId: string
}) {
    const [conversations, setConversations] = useState(initialConversations);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        // Sync with props if they change (e.g. after navigation/refresh)
        setConversations(initialConversations);
    }, [initialConversations]);

    useEffect(() => {
        const channel = supabase
            .channel('messages-list-updates')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                },
                (payload) => {
                    const newMessage = payload.new as any;

                    // Ignore my own messages for unread count, but maybe update timestamp?
                    // If I sent it, I don't increment unread.
                    // If someone else sent it, I increment.
                    const isFromMe = newMessage.sender_id === currentUserId;

                    setConversations((prev) => {
                        // Check if this message belongs to any known conversation
                        const existingConvoIndex = prev.findIndex(c => c.id === newMessage.conversation_id);

                        if (existingConvoIndex === -1) {
                            // New conversation? We might need to refresh to fetch profile data.
                            router.refresh();
                            return prev;
                        }

                        const updatedConvo = { ...prev[existingConvoIndex] };
                        updatedConvo.updated_at = newMessage.created_at;

                        if (!isFromMe) {
                            updatedConvo.unreadCount += 1;
                        }

                        // Move to top
                        const newList = [...prev];
                        newList.splice(existingConvoIndex, 1);
                        newList.unshift(updatedConvo);
                        return newList;
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [currentUserId, router, supabase]);

    if (conversations.length === 0) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                No conversations yet.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {conversations.map((convo) => (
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
                                <div className="flex items-center gap-2 ml-2">
                                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                                        {formatDistanceToNow(
                                            new Date(
                                                (convo.updated_at.endsWith('Z') || convo.updated_at.includes('+'))
                                                    ? convo.updated_at
                                                    : convo.updated_at + 'Z'
                                            ),
                                            { addSuffix: true }
                                        )}
                                    </div>
                                    {convo.unreadCount > 0 && (
                                        <div className="bg-red-500 text-white text-[10px] font-bold h-5 min-w-5 flex items-center justify-center px-1.5 rounded-full">
                                            {convo.unreadCount}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="text-sm text-muted-foreground truncate">
                                Click to view conversation
                            </div>
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
}
