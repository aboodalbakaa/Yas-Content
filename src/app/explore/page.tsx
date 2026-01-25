import { createClient } from '@/utils/supabase/server';
import NavbarClient from '@/components/navbar-client';
import ExploreGrid from '@/components/explore-grid';
import { Shuffle } from 'lucide-react';

export const revalidate = 60; // Revalidate every minute for "fresh" feed feel

export default async function ExplorePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Fetch official posts
    const { data: posts } = await supabase
        .from('posts')
        .select(`
            id,
            type,
            url,
            thumbnail,
            description,
            created_at,
            profiles (
                id,
                username,
                full_name,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false })
        .limit(50);

    // 2. Fetch profiles with legacy portfolio items
    const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, portfolio_items')
        .not('portfolio_items', 'is', null)
        .limit(50);

    let feedItems: any[] = [];

    // Add Posts
    if (posts) {
        feedItems = posts.map((post: any) => ({
            id: post.id,
            type: post.type,
            url: post.url,
            thumbnail: post.thumbnail,
            description: post.description,
            created_at: post.created_at,
            owner: {
                id: post.profiles?.id,
                username: post.profiles?.username || 'unknown',
                full_name: post.profiles?.full_name || 'Creator',
                avatar_url: post.profiles?.avatar_url
            }
        }));
    }

    // Add Legacy Portfolio Items
    if (profiles) {
        profiles.forEach(profile => {
            const items = (profile.portfolio_items as any[]) || [];
            items.forEach((item, index) => {
                feedItems.push({
                    id: `legacy-${profile.id}-${index}`, // Unique legacy ID
                    ...item,
                    created_at: new Date().toISOString(), // Mock date
                    owner: {
                        id: profile.id,
                        username: profile.username || 'unknown',
                        full_name: profile.full_name || 'Creator',
                        avatar_url: profile.avatar_url
                    }
                });
            });
        });
    }

    // 3. Shuffle (Fisher-Yates) for discovery
    for (let i = feedItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [feedItems[i], feedItems[j]] = [feedItems[j], feedItems[i]];
    }

    return (
        <>
            <NavbarClient user={user} role={null} />
            <main className="min-h-screen bg-transparent pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-center justify-between mb-12 text-center md:text-left">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/50">
                                Explore
                            </h1>
                            <p className="text-muted-foreground text-lg max-w-xl">
                                Discover the world's best UGC creators and trending content.
                            </p>
                        </div>
                        <div className="mt-6 md:mt-0 hidden md:block">
                            <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm font-medium transition-colors border border-white/10">
                                <Shuffle className="w-4 h-4" /> Shuffle Feed
                            </button>
                        </div>
                    </div>

                    {/* Feed */}
                    {feedItems.length > 0 ? (
                        <ExploreGrid items={feedItems} />
                    ) : (
                        <div className="py-24 text-center rounded-2xl bg-white/5 border border-white/5 border-dashed">
                            <h3 className="text-xl font-bold text-white mb-2">It's quiet here...</h3>
                            <p className="text-muted-foreground">Start uploading content to your profile to appear on Explore!</p>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
