'use client';

import Image from 'next/image';

import { User } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, User as UserIcon } from 'lucide-react';
import NotificationBell from './notification-bell';

export default function NavbarClient({ user, role }: { user: User | null, role: string | null }) {
    const [isOpen, setIsOpen] = useState(false);
    const supabase = createClient();
    const router = useRouter();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.refresh();
    };

    const [displayName, setDisplayName] = useState<string | null>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [unreadMessages, setUnreadMessages] = useState(0);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) return;
            const { data } = await supabase.from('profiles').select('full_name, username, avatar_url').eq('id', user.id).single();
            if (data) {
                setDisplayName(data.full_name || data.username || user.email);
                setAvatarUrl(data.avatar_url);
            }
        };
        fetchProfile();

        // Fetch unread messages count
        const fetchUnreadMessages = async () => {
            if (!user) return;

            // We need to find conversations I am in first? 
            // Or just query messages directly if RLS allows.
            // RLS allows viewing messages I am part of.

            const { count } = await supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .neq('sender_id', user.id)
                .is('read_at', null);

            setUnreadMessages(count || 0);
        };
        fetchUnreadMessages();

        // Subscribe to new messages
        const channel = supabase
            .channel('navbar-messages')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages'
                },
                (payload) => {
                    const newMsg = payload.new as any;
                    // Only process messages NOT sent by me
                    if (user && newMsg.sender_id !== user.id) {
                        setUnreadMessages(prev => prev + 1);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };

    }, [user, supabase]); // Supabase client is stable

    return (
        <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-[#0C0C0C]/80 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2">
                    <div className="relative h-8 w-24">
                        <Image
                            src="https://cdn.prod.website-files.com/68326d63cb787ed246b586d0/683520049967589be80eaf20_YAS!Marketing.png"
                            alt="Yas Marketing"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </Link>

                <div className="hidden md:flex items-center gap-6">
                    {user && role === 'brand' && (
                        <Link href="/brand/dashboard" className="text-sm font-bold text-primary hover:text-white transition-colors">
                            Brand Dashboard
                        </Link>
                    )}

                    {user && role !== 'brand' && (
                        <>
                            <Link href="/dashboard" className="text-sm font-bold text-primary hover:text-white transition-colors flex items-center gap-1">
                                <span>Dashboard</span>
                            </Link>
                            <span className="w-1 h-1 rounded-full bg-white/20"></span>
                        </>
                    )}

                    {user ? (
                        <>
                            <Link href="/campaigns" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                                Find Work
                            </Link>
                            <Link href="/creators" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                                Creators
                            </Link>
                            <Link href="/explore" className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 hover:opacity-80 transition-opacity">
                                Explore
                            </Link>
                            <Link href="/messages" className="relative text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                                Messages
                                {unreadMessages > 0 && (
                                    <span className="absolute -top-1 -right-2 flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                                    </span>
                                )}
                            </Link>
                        </>
                    ) : (
                        <Link href="/explore" className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 hover:opacity-80 transition-opacity">
                            Explore
                        </Link>
                    )}

                    <Link href="/how-it-works" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                        How it Works
                    </Link>
                </div>

                <div className="hidden md:flex items-center gap-4">
                    {user ? (
                        <>
                            <NotificationBell userId={user.id} />
                            <Link href={`/creators/${user.id}`} className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors">
                                {avatarUrl ? (
                                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/10">
                                        <Image src={avatarUrl} alt="User" fill className="object-cover" />
                                    </div>
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                                        <UserIcon className="h-4 w-4" />
                                    </div>
                                )}
                                <span className="hidden lg:inline-block font-semibold">{displayName || user.email}</span>
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Sign In
                            </Link>
                            <Link href="/signup" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
                                Get Started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile menu button */}
                <div className="md:hidden">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-2 text-muted-foreground hover:text-foreground"
                    >
                        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {isOpen && (
                <div className="space-y-1 px-4 py-6">
                    {user ? (
                        <>
                            <Link href="/campaigns" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                                Campaigns
                            </Link>
                            <Link href="/creators" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                                Creators
                            </Link>
                            <Link href="/notifications" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                                Notifications
                            </Link>
                        </>
                    ) : null}

                    <Link href="/how-it-works" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                        How it Works
                    </Link>
                    <div className="mt-6 flex flex-col gap-4">
                        {user ? (
                            <>
                                <Link href={`/creators/${user.id}`} className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                                    My Profile
                                </Link>

                                <button
                                    onClick={handleSignOut}
                                    className="w-full rounded-lg border border-input bg-transparent px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                                >
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="block w-full text-center rounded-lg border border-input bg-transparent px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground">
                                    Sign In
                                </Link>
                                <Link href="/signup" className="block w-full text-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
