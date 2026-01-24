import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Users } from 'lucide-react';

export default async function BrandDashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Check if user is a brand
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

    if (profile?.role !== 'brand') {
        return (
            <>
                <Navbar />
                <div className="min-h-screen bg-background pt-24 text-center text-white px-4">
                    <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
                    <p className="text-muted-foreground mb-6">This area is for Brands only.</p>
                    <Link href="/dashboard" className="text-primary hover:underline">Go to Creator Dashboard</Link>
                </div>
            </>
        );
    }

    // Fetch campaigns created by this brand
    const { data: campaigns } = await supabase
        .from('campaigns')
        .select('*, applications(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">Brand Dashboard</h1>
                            <p className="text-muted-foreground">Manage your campaigns and hire creators.</p>
                        </div>
                        <Link
                            href="/brand/create"
                            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/25 hover:bg-primary/90"
                        >
                            <Plus className="h-4 w-4" />
                            New Campaign
                        </Link>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {campaigns?.map((campaign) => (
                            <div key={campaign.id} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-card transition-all hover:border-primary/50">
                                <div className="aspect-video w-full overflow-hidden bg-white/5">
                                    {campaign.cover_image && (
                                        <img
                                            src={campaign.cover_image}
                                            alt={campaign.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    )}
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">{campaign.title}</h3>
                                    <div className="flex items-center justify-between mt-4">
                                        <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                                            {campaign.budget}
                                        </span>
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                            <Users className="h-4 w-4" />
                                            {/* @ts-ignore */}
                                            <span className="text-sm">{campaign.applications?.[0]?.count || 0} applicants</span>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/brand/campaigns/${campaign.id}`}
                                        className="mt-6 block w-full rounded-lg border border-white/10 bg-white/5 py-2.5 text-center text-sm font-medium text-white hover:bg-white/10 transition-colors"
                                    >
                                        Manage
                                    </Link>
                                </div>
                            </div>
                        ))}

                        {(!campaigns || campaigns.length === 0) && (
                            <div className="col-span-full rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/5">
                                <div className="mx-auto h-12 w-12 rounded-full bg-white/10 flex items-center justify-center mb-4">
                                    <Plus className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium text-white mb-1">No campaigns yet</h3>
                                <p className="text-muted-foreground mb-6">Create your first campaign to start receiving applications.</p>
                                <Link href="/brand/create" className="text-primary hover:underline">Create Campaign</Link>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
