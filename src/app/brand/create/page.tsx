'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import NavbarClient from '@/components/navbar-client';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CreateCampaignPage() {
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        budget: '',
        deadline: '',
        cover_image: '',
        brand_name: '', // We can auto-fill this or let them set a display name
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            router.push('/login');
            return;
        }

        const { error } = await supabase.from('campaigns').insert({
            ...formData,
            user_id: user.id,
            status: 'active',
            // Provide a default if brand_name is empty, or enforce it
            brand_name: formData.brand_name || 'My Brand',
        });

        if (error) {
            alert('Error: ' + error.message);
        } else {
            router.push('/brand/dashboard');
        }
        setLoading(false);
    };

    return (
        <>
            {/* We pass user=null initially as it fetches on client or we can fetch in useEffect. 
          For simplicity in this client page, we assume auth check happens on submission or we add a useAuth hook. 
      */}
            <NavbarClient user={null} role="brand" />

            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <Link href="/brand/dashboard" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    <div className="rounded-2xl border border-white/10 bg-card p-8 shadow-xl">
                        <h1 className="text-2xl font-bold text-white mb-6">Post a New Campaign</h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Campaign Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="e.g. Summer Skincare Launch UGC"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Brand Name (Display)</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="e.g. GlowCo"
                                    value={formData.brand_name}
                                    onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Description</label>
                                <textarea
                                    required
                                    rows={5}
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Describe what you need..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Budget</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        placeholder="$500"
                                        value={formData.budget}
                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Deadline</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Cover Image URL</label>
                                <input
                                    type="url"
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="https://..."
                                    value={formData.cover_image}
                                    onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-xl bg-primary py-4 text-sm font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
                            >
                                {loading ? 'Posting...' : 'Post Campaign'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </>
    );
}
