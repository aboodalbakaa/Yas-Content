'use client';

import { createClient } from '@/utils/supabase/client';
import NavbarClient from '@/components/navbar-client'; // Using client navbar
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { notFound, useRouter } from 'next/navigation';
import { Instagram, Globe, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';
import PortfolioGrid from '@/components/portfolio-grid';
import QuickUpload from '@/components/quick-upload';
import ShareButton from '@/components/share-button';
import { toggleFollow, getFollowStatus, startConversation } from '@/actions/social';

export default function CreatorProfile({ params }: { params: Promise<{ id: string }> }) {
    const [activeTab, setActiveTab] = useState<'posts' | 'reels'>('posts');
    const [profile, setProfile] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const [campaigns, setCampaigns] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const { id } = await params;
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', id)
                .single();

            // Fetch real posts with computed likes count
            // Note: Supabase returns count as an array of objects
            const { data: realPosts } = await supabase
                .from('posts')
                .select('*, post_likes(count)')
                .eq('user_id', id)
                .order('created_at', { ascending: false });

            if (data && realPosts) {
                // Map the ugly Supabase count response to a clean number
                data.portfolio_items = realPosts.map((p: any) => ({
                    ...p,
                    likes_count: p.post_likes?.[0]?.count || 0
                }));
            }

            setProfile(data);

            // IF BRAND: Fetch their active campaigns instead of relying on portfolio
            if (data && data.role === 'brand') {
                const { data: brandCampaigns } = await supabase
                    .from('campaigns')
                    .select('*')
                    .eq('user_id', id)
                    .neq('status', 'draft')
                    .order('created_at', { ascending: false });
                setCampaigns(brandCampaigns || []);
            }

            if (user && data) {
                const status = await getFollowStatus(data.id);
                setIsFollowing(status);
            }

            // Fetch follower count
            const { count } = await supabase
                .from('follows')
                .select('*', { count: 'exact', head: true })
                .eq('following_id', id);

            // Inject count into profile object temporarily for display
            setProfile({ ...data, followers_count: count });

            setLoading(false);
        };
        fetchData();
    }, [params]);

    const handleConnect = async () => {
        if (!user) return router.push('/login');
        setIsConnecting(true);
        try {
            const newStatus = await toggleFollow(profile.id);
            setIsFollowing(newStatus);
        } catch (error) {
            console.error(error);
            alert('Failed to update connection status');
        } finally {
            setIsConnecting(false);
        }
    };

    const handleMessage = async () => {
        if (!user) return router.push('/login');
        try {
            const conversationId = await startConversation(profile.id);
            router.push(`/messages/${conversationId}`);
        } catch (error) {
            console.error(error);
            alert('Failed to start conversation');
        }
    };

    if (loading) return <div className="min-h-screen bg-black" />;

    if (!profile) return notFound();

    // Determine social link (placeholder logic for now if column is empty)
    const socials = profile.social_links || {};
    const portfolio = (profile.portfolio_items as any[]) || [];
    const isBrand = profile.role === 'brand';

    // UPDATED GRID LOGIC: 'posts' shows ALL, 'reels' shows ONLY videos
    const filteredPortfolio = activeTab === 'posts'
        ? portfolio
        : portfolio.filter(p => p.type === 'video');

    const isOwnProfile = user?.id === profile?.id;

    return (
        <>
            <NavbarClient user={user} role={user?.id === profile.id ? profile.role : 'creator'} />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
                        {/* Avatar */}
                        <div className="relative w-32 h-32 md:w-40 md:h-40 flex-shrink-0">
                            <div className="rounded-full overflow-hidden border-2 border-white/10 w-full h-full relative">
                                <Image
                                    src={profile.avatar_url || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80'} // Business fallback
                                    alt={profile.full_name || 'User'}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center gap-4 mb-4">
                                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                                    {profile.username || profile.full_name || 'User'}
                                    {isBrand && (
                                        <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20 uppercase tracking-wide">
                                            Brand
                                        </span>
                                    )}
                                </h1>

                                {isOwnProfile ? (
                                    <div className="flex items-center gap-3">
                                        {!isBrand && <QuickUpload userId={user!.id} />}
                                        <Link href="/profile/edit" className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm font-medium transition-colors border border-white/5">
                                            Edit Profile
                                        </Link>
                                        <ShareButton title={`Check out my profile on Yas Content!`} />
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleConnect}
                                            disabled={isConnecting}
                                            className={`px-6 py-1.5 rounded-lg text-sm font-medium transition-all shadow-lg ${isFollowing ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-primary text-white hover:bg-primary/90 shadow-primary/25'}`}
                                        >
                                            {isConnecting ? '...' : isFollowing ? 'Following' : 'Follow'}
                                        </button>
                                        <button
                                            onClick={handleMessage}
                                            className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
                                        >
                                            Message
                                        </button>
                                        <ShareButton title={`Check out ${profile.full_name} on Yas Content!`} />
                                    </div>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-center md:justify-start gap-8 mb-6 text-sm">
                                <div className="text-center md:text-left">
                                    <span className="font-bold text-white block md:inline md:mr-1">
                                        {isBrand ? campaigns.length : portfolio.length}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {isBrand ? 'active campaigns' : 'posts'}
                                    </span>
                                </div>
                                <div className="text-center md:text-left">
                                    <span className="font-bold text-white block md:inline md:mr-1">{profile.followers_count || 0}</span>
                                    <span className="text-muted-foreground">followers</span>
                                </div>
                            </div>

                            {/* Bio */}
                            <div className="space-y-1">
                                <p className="font-semibold text-white">{profile.full_name}</p>
                                <p className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed max-w-lg mx-auto md:mx-0">
                                    {profile.bio || (isBrand ? "We are looking for talented creators to help tell our story." : "No bio yet. I'm a UGC creator ready to work!")}
                                </p>
                            </div>

                            {/* Creator Hub Widget (Owner Only) */}
                            {isOwnProfile && (
                                <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-blue-600/10 border border-primary/20 backdrop-blur-sm">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-bold text-white flex items-center gap-2">
                                            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                                            {isBrand ? 'Brand Hub' : 'Creator Hub'}
                                        </h3>
                                        <Link href={isBrand ? "/brand/dashboard" : "/dashboard"} className="text-xs font-medium text-primary hover:text-white transition-colors">
                                            View Dashboard →
                                        </Link>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Link href={isBrand ? "/brand/dashboard" : "/dashboard"} className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group">
                                            <div className="text-xs text-muted-foreground mb-1">Applications</div>
                                            <div className="text-lg font-bold text-white group-hover:text-primary transition-colors">Track Status</div>
                                        </Link>
                                        <Link href={isBrand ? "/brand/create" : "/campaigns"} className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group">
                                            <div className="text-xs text-muted-foreground mb-1">Opportunities</div>
                                            <div className="text-lg font-bold text-white group-hover:text-primary transition-colors">{isBrand ? 'Post Campaign' : 'Find Work'}</div>
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {/* Socials / Details */}
                            {socials && Object.keys(socials).length > 0 && (
                                <div className="flex items-center justify-center md:justify-start gap-4 mt-4 text-primary text-sm font-medium">
                                    {socials.instagram && (
                                        <a href={`https://instagram.com/${socials.instagram}`} target="_blank" className="flex items-center gap-1 hover:text-white transition-colors">
                                            <Instagram className="w-4 h-4" /> {socials.instagram}
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="border-t border-white/10 pt-8">
                        {isBrand ? (
                            // BRAND VIEW: Show Campaigns
                            <div>
                                <h3 className="text-lg font-bold text-white mb-6">Active Campaigns</h3>
                                {campaigns.length > 0 ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {campaigns.map((c) => (
                                            <Link key={c.id} href={`/campaigns/${c.id}`} className="block p-5 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors group">
                                                <div className="font-bold text-white group-hover:text-primary mb-1">{c.title}</div>
                                                <div className="text-sm text-muted-foreground line-clamp-2">{c.description}</div>
                                                <div className="mt-4 flex items-center justify-between text-xs font-medium">
                                                    <span className="text-green-400 bg-green-400/10 px-2 py-0.5 rounded capitalize">{c.status}</span>
                                                    <span className="text-white">${c.budget}</span>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center text-muted-foreground">
                                        No active campaigns yet.
                                    </div>
                                )}
                            </div>
                        ) : (
                            // CREATOR VIEW: Show Portfolio
                            <>
                                <div className="flex justify-center gap-12 mb-8 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                                    <button
                                        onClick={() => setActiveTab('posts')}
                                        className={`${activeTab === 'posts' ? 'text-white border-t border-white' : 'border-t border-transparent hover:text-white'} -mt-[33px] pt-4 flex items-center gap-2 transition-all`}
                                    >
                                        <svg aria-label="" className="w-3 h-3" fill="currentColor" height="12" role="img" viewBox="0 0 24 24" width="12"><rect fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="18" x="3" y="3"></rect><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.015" x2="9.015" y1="3" y2="21"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="14.985" x2="14.985" y1="3" y2="21"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="9.015" y2="9.015"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="14.985" y2="14.985"></line></svg>
                                        Posts
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('reels')}
                                        className={`${activeTab === 'reels' ? 'text-white border-t border-white' : 'border-t border-transparent hover:text-white'} -mt-[33px] pt-4 flex items-center gap-2 transition-all`}
                                    >
                                        <svg aria-label="" className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12.87 1.51l-4.903 0.487c-0.535 0.053-0.897 0.521-0.843 1.056l0.287 2.89L2.943 14.88c-0.218 2.193 1.378 4.148 3.57 4.366l0.298 0.03c2.193 0.218 4.148-1.378 4.366-3.57l3.86-10.224 2.164 0.215 1.147 11.53c0.165 1.658 1.637 2.895 3.32 2.76l0.288-0.023c1.657-0.133 2.894-1.637 2.76-3.32l-1.677-13.623c-0.065-0.534-0.547-0.92-1.082-0.867l-9.087 0.902z" /></svg>
                                        Reels
                                    </button>
                                </div>

                                {filteredPortfolio.length > 0 ? (
                                    <PortfolioGrid items={filteredPortfolio} currentUserId={user?.id} creatorProfile={profile} />
                                ) : (
                                    // Empty State
                                    <div className="py-20 text-center border border-dashed border-white/10 rounded-xl bg-white/5">
                                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                                            <span className="text-2xl">📷</span>
                                        </div>
                                        <h3 className="text-lg font-medium text-white mb-2">No Posts Yet</h3>
                                        <p className="text-muted-foreground max-w-sm mx-auto">
                                            When creators upload portfolio items, they will appear here.
                                        </p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                </div>
            </main >
        </>
    );
}
