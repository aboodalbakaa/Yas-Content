import { createClient } from '@/utils/supabase/server';
import NavbarClient from '@/components/navbar-client';
import ExploreGrid from '@/components/explore-grid';
import { Shuffle } from 'lucide-react';

export const revalidate = 60; // Revalidate every minute for "fresh" feed feel

export default async function ExplorePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Fetch all profiles that have portfolio items
    // In a real app we would paginate this, but for MVP fetching all (limit 50) is fine.
    const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, portfolio_items')
        .not('portfolio_items', 'is', null)
        .limit(50);

    // 2. Flatten into a single feed
    let feedItems: any[] = [];
    if (profiles) {
        profiles.forEach(profile => {
            const items = (profile.portfolio_items as any[]) || [];
            items.forEach((item, index) => {
                feedItems.push({
                    id: `${profile.id}-${index}`, // Synthetic ID
                    ...item,
                    created_at: new Date().toISOString(), // Mock date if missing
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
