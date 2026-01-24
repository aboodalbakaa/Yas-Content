import Navbar from '@/components/navbar';
import Link from 'next/link';

export default function CreatorsPage() {
    const creators = [
        { name: "Sarah J.", handle: "@sarah.content", niche: "Lifestyle & Beauty", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200&h=200" },
        { name: "Mike T.", handle: "@techmike", niche: "Tech Reviews", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200" },
        { name: "Jessica L.", handle: "@jess.fitt", niche: "Fitness", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=200" },
        { name: "David R.", handle: "@chef.dave", niche: "Food & Cooking", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200" },
    ];

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl font-bold text-white mb-4">Meet Our Top Creators</h1>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            Authentic storytellers ready to bring your brand to life.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {creators.map((c, i) => (
                            <div key={i} className="group relative overflow-hidden rounded-2xl bg-card border border-white/10 hover:border-primary/50 transition-all duration-300">
                                <div className="aspect-square w-full overflow-hidden">
                                    <img
                                        src={c.img}
                                        alt={c.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <div className="p-4 relative z-10 bg-gradient-to-t from-black/90 to-transparent -mt-12 pt-12">
                                    <h3 className="text-lg font-bold text-white">{c.name}</h3>
                                    <p className="text-sm text-primary mb-1">{c.handle}</p>
                                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/10 text-xs text-muted-foreground border border-white/10">
                                        {c.niche}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 text-center">
                        <p className="text-muted-foreground mb-6">Ready to join them?</p>
                        <Link href="/signup?role=creator" className="rounded-full bg-white/10 border border-white/10 px-8 py-3 text-white font-medium hover:bg-white/20 transition-all">
                            Become a Creator
                        </Link>
                    </div>
                </div>
            </main>
        </>
    );
}
