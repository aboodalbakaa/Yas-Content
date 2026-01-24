import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import { Instagram, Globe, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';

export default async function CreatorProfile({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    // Fetch Profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

    if (!profile) {
        return notFound();
    }

    // Determine social link (placeholder logic for now if column is empty)
    const socials = profile.social_links || {};
    const portfolio = (profile.portfolio_items as any[]) || [];

    // Placeholder for "Is this me?" check
    const { data: { user } } = await supabase.auth.getUser();
    const isOwnProfile = user?.id === profile.id;

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">

                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
                        {/* Avatar */}
                        <div className="relative w-32 h-32 md:w-40 md:h-40 flex-shrink-0">
                            <div className="rounded-full overflow-hidden border-2 border-white/10 w-full h-full relative">
                                <Image
                                    src={profile.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=200'} // Fallback
                                    alt={profile.full_name || 'Creator'}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left">
                            <div className="flex flex-col md:flex-row items-center gap-4 mb-4">
                                <h1 className="text-2xl font-bold text-white">{profile.username || profile.full_name || 'Creator'}</h1>

                                {isOwnProfile ? (
                                    <Link href="/profile/edit" className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors">
                                        Edit Profile
                                    </Link>
                                ) : (
                                    <div className="flex gap-2">
                                        <button className="px-6 py-1.5 bg-primary text-white hover:bg-primary/90 rounded-lg text-sm font-medium transition-all shadow-lg shadow-primary/25">
                                            Connect
                                        </button>
                                        <button className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors">
                                            Message
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-center md:justify-start gap-8 mb-6 text-sm">
                                <div className="text-center md:text-left">
                                    <span className="font-bold text-white block md:inline md:mr-1">{portfolio.length}</span>
                                    <span className="text-muted-foreground">posts</span>
                                </div>
                                <div className="text-center md:text-left">
                                    <span className="font-bold text-white block md:inline md:mr-1">1.2k</span>
                                    <span className="text-muted-foreground">followers</span>
                                </div>
                                <div className="text-center md:text-left">
                                    <span className="font-bold text-white block md:inline md:mr-1">4.8</span>
                                    <span className="text-muted-foreground">rating</span>
                                </div>
                            </div>

                            {/* Bio */}
                            <div className="space-y-1">
                                <p className="font-semibold text-white">{profile.full_name}</p>
                                <p className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed max-w-lg mx-auto md:mx-0">
                                    {profile.bio || "No bio yet. I'm a UGC creator ready to work!"}
                                </p>
                            </div>

                            {/* Socials / Details */}
                            {socials && Object.keys(socials).length > 0 && (
                                <div className="flex items-center justify-center md:justify-start gap-4 mt-4 text-primary text-sm font-medium">
                                    {socials.instagram && (
                                        <a href={`https://instagram.com/${socials.instagram}`} target="_blank" className="flex items-center gap-1 hover:text-white transition-colors">
                                            <Instagram className="w-4 h-4" /> {socials.instagram}
                                        </a>
                                    )}
                                    {/* Add more as needed */}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="border-t border-white/10 pt-8">
                        {/* Tabs (optional future expansion: Posts, Reels, Tagged) */}
                        <div className="flex justify-center gap-12 mb-8 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                            <span className="text-white border-t border-white -mt-[33px] pt-4 flex items-center gap-2">
                                <svg aria-label="" className="w-3 h-3" fill="currentColor" height="12" role="img" viewBox="0 0 24 24" width="12"><rect fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="18" x="3" y="3"></rect><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.015" x2="9.015" y1="3" y2="21"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="14.985" x2="14.985" y1="3" y2="21"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="9.015" y2="9.015"></line><line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="14.985" y2="14.985"></line></svg>
                                Posts
                            </span>
                            <span className="border-t border-transparent -mt-[33px] pt-4 flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
                                Reels
                            </span>
                        </div>

                        {portfolio.length > 0 ? (
                            <div className="grid grid-cols-3 gap-1 md:gap-8">
                                {portfolio.map((item: any, i: number) => (
                                    <div key={i} className="aspect-square relative group bg-card cursor-pointer overflow-hidden">
                                        {/* Overlay */}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center text-white font-bold gap-4">
                                            <span className="flex items-center gap-1"><span className="text-lg">♥</span> 154</span>
                                            <span className="flex items-center gap-1"><span className="text-lg">💬</span> 21</span>
                                        </div>

                                        {item.thumbnail || item.url ? (
                                            <img src={item.thumbnail || item.url} alt="Portfolio" className="object-cover w-full h-full" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-white/5">
                                                <span className="text-xs text-muted-foreground">No Media</span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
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
                    </div>

                </div>
            </main>
        </>
    );
}
