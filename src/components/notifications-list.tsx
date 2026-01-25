'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle, Info, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function NotificationsList({ initialNotifications, userId }: { initialNotifications: any[], userId: string }) {
    const [notifications, setNotifications] = useState(initialNotifications);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        // Mark unread as read on mount
        const markRead = async () => {
            const unreadIds = notifications.filter((n: any) => !n.is_read).map((n: any) => n.id);
            if (unreadIds.length > 0) {
                await supabase
                    .from('notifications')
                    .update({ is_read: true })
                    .in('id', unreadIds);
                router.refresh(); // Update bell
            }
        };
        markRead();
    }, [notifications, router, supabase]);

    const getIcon = (type: string) => {
        switch (type) {
            case 'message': return <MessageCircle className="w-5 h-5 text-blue-400" />;
            case 'application': return <CheckCircle className="w-5 h-5 text-green-400" />;
            default: return <Info className="w-5 h-5 text-white" />;
        }
    };

    return (
        <div className="space-y-4">
            {notifications.length > 0 ? (
                notifications.map((n, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        key={n.id}
                        className={`p-4 rounded-xl border transition-colors ${n.is_read ? 'bg-white/5 border-white/5 opacity-80' : 'bg-white/10 border-primary/50'}`}
                    >
                        <div className="flex gap-4">
                            <div className="mt-1 p-2 rounded-full bg-white/5 shrink-0 h-fit">
                                {getIcon(n.type)}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-white text-base mb-1">{n.title}</h3>
                                <p className="text-muted-foreground text-sm mb-3">{n.content}</p>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground/50">
                                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                                    </span>
                                    {n.link && (
                                        <Link href={n.link} className="text-xs font-bold text-primary hover:underline">
                                            View Details
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))
            ) : (
                <div className="text-center py-12 text-muted-foreground border border-dashed border-white/10 rounded-xl">
                    No notifications yet.
                </div>
            )}
        </div>
    );
}
