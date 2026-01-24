import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Users, BarChart3, ArrowRight, Calendar, DollarSign } from 'lucide-react';
import NavbarClient from '@/components/navbar-client';

export default async function BrandDashboard() {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // specific role check
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (!profile || profile.role !== 'brand') {
        redirect('/');
    }

    // Fetch campaigns created by this brand
    const { data: campaigns } = await supabase
        .from('campaigns')
        .select(`
            *,
            applications (count)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    const totalCampaigns = campaigns?.length || 0;
    const totalApplications = campaigns?.reduce((acc, curr) => acc + (curr.applications?.[0]?.count || 0), 0) || 0;

    return (
        <>
            <NavbarClient user={user} role="brand" />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Brand Dashboard</h1>
                            <p className="text-muted-foreground mt-1">Manage your campaigns and incoming creators.</p>
                        </div>
                        <Link href="/brand/create" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/25">
                            <Plus className="w-5 h-5" />
                            Create New Campaign
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        <div className="p-6 rounded-2xl bg-card border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                                    <BarChart3 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Campaigns</p>
                                    <h3 className="text-2xl font-bold text-white">{totalCampaigns}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 rounded-2xl bg-card border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Applicants</p>
                                    <h3 className="text-2xl font-bold text-white">{totalApplications}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 rounded-2xl bg-card border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-xl bg-green-500/10 text-green-500">
                                    <DollarSign className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Spent</p>
                                    <h3 className="text-2xl font-bold text-white">$0.00</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Campaigns List */}
                    <h2 className="text-xl font-bold text-white mb-6">Your Campaigns</h2>

                    {campaigns && campaigns.length > 0 ? (
                        <div className="grid gap-6">
                            {campaigns.map((campaign) => (
                                <div key={campaign.id} className="flex flex-col md:flex-row items-center gap-6 p-6 rounded-2xl bg-card border border-white/10 hover:border-primary/50 transition-colors group">
                                    <div className="relative w-full md:w-32 h-20 rounded-lg overflow-hidden shrink-0">
                                        <Image
                                            src={campaign.image_url || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80'}
                                            alt={campaign.title}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 w-full">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-lg font-bold text-white truncate">{campaign.title}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${campaign.status === 'active'
                                                    ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                                    : 'bg-muted text-muted-foreground border-white/10'
                                                }`}>
                                                {campaign.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <DollarSign className="w-3 h-3" />
                                                ${campaign.budget}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Users className="w-3 h-3" />
                                                {campaign.applications?.[0]?.count || 0} Applicants
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                Due {new Date(campaign.deadline).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/brand/campaigns/${campaign.id}`}
                                        className="w-full md:w-auto px-6 py-2 rounded-full border border-white/10 bg-white/5 text-white font-medium text-sm hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                                    >
                                        Manage
                                        <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 rounded-2xl border border-dashed border-white/10 bg-white/5">
                            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                                <Plus className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">No campaigns yet</h3>
                            <p className="text-muted-foreground mb-6">Create your first campaign to start receiving creator applications.</p>
                            <Link href="/brand/create" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary/90 transition-all">
                                Create Campaign
                            </Link>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
