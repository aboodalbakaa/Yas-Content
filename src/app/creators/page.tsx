import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import Link from 'next/link';
import Image from 'next/image';

export default async function CreatorsPage() {
    const supabase = await createClient();

    // Fetch creators (profiles that have updated their avatar or bio)
    const { data: creators } = await supabase
        .from('profiles')
        .select('*')
        //.not('avatar_url', 'is', null) // Commented out to ensure user sees themselves even if no avatar yet
        .neq('role', 'brand') // Exclude brands
        .limit(100);

    const { data: { user } } = await supabase.auth.getUser();

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-transparent pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl font-bold text-white mb-4">Meet Our Top Creators</h1>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            Authentic storytellers ready to bring your brand to life.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {creators && creators.length > 0 ? (
                            creators.map((c) => (
                                <Link key={c.id} href={`/creators/${c.id}`} className="group relative overflow-hidden rounded-2xl bg-card border border-white/10 hover:border-primary/50 transition-all duration-300">
                                    <div className="aspect-square w-full overflow-hidden bg-white/5 relative">
                                        <Image
                                            src={c.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=200"}
                                            alt={c.full_name || 'Creator'}
                                            fill
                                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <div className="p-4 relative z-10 bg-gradient-to-t from-black/90 to-transparent -mt-12 pt-12">
                                        <h3 className="text-lg font-bold text-white truncate">{c.full_name || c.username || 'Creator'}</h3>
                                        <p className="text-sm text-primary mb-1">@{c.username || 'user'}</p>
                                        <span className="inline-block px-2 py-0.5 rounded-full bg-white/10 text-xs text-muted-foreground border border-white/10">
                                            UGC Creator
                                        </span>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <p className="text-muted-foreground">No creators found yet. Be the first!</p>
                            </div>
                        )}
                    </div>

                    {!user && (
                        <div className="mt-16 text-center">
                            <p className="text-muted-foreground mb-6">Ready to join them?</p>
                            <Link href="/signup?role=creator" className="rounded-full bg-white/10 border border-white/10 px-8 py-3 text-white font-medium hover:bg-white/20 transition-all">
                                Become a Creator
                            </Link>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
