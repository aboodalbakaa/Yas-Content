import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, CheckCircle2, XCircle, Clock, ExternalLink, Calendar, DollarSign, MessageSquare } from 'lucide-react';
import NavbarClient from '@/components/navbar-client';
import ApplicationStatusBadge from './application-status-badge'; // We'll create this small client component for interactivity

export default async function ManageCampaignPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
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

    // Fetch Campaign Details
    const { data: campaign } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', id)
        .single();

    if (!campaign) {
        return <div>Campaign not found</div>;
    }

    if (campaign.user_id !== user.id) {
        return <div>Unauthorized</div>;
    }

    // Fetch Applications
    // Simplified query for debugging
    const { data: applications, error: appError } = await supabase
        .from('applications')
        .select('*')
        .eq('campaign_id', id)
        .order('created_at', { ascending: false });

    // Fetch profiles manually to debug join issue
    let enrichedApplications = applications || [];
    if (applications && applications.length > 0) {
        const userIds = applications.map(app => app.user_id);
        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name, username, avatar_url, social_links')
            .in('id', userIds);

        enrichedApplications = applications.map(app => ({
            ...app,
            profiles: profiles?.find(p => p.id === app.user_id) || null
        }));
    } else {
        console.log('Debug: No applications found for campaign', id, 'Error:', appError);
    }

    return (
        <>
            <NavbarClient user={user} role="brand" />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link href="/brand/dashboard" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    {/* Campaign Header */}
                    <div className="bg-card border border-white/10 rounded-2xl p-8 mb-8 flex flex-col md:flex-row gap-8">
                        <div className="relative w-full md:w-64 aspect-video rounded-xl overflow-hidden shrink-0">
                            <Image
                                src={campaign.image_url || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80'}
                                alt={campaign.title}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold text-white mb-2">{campaign.title}</h1>
                                    <p className="text-muted-foreground line-clamp-2">{campaign.description}</p>
                                </div>
                                <div className={`px-4 py-2 rounded-full text-sm font-bold border ${campaign.status === 'active'
                                    ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                    : 'bg-muted text-muted-foreground border-white/10'
                                    }`}>
                                    {campaign.status.toUpperCase()}
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground pt-4 border-t border-white/10 mt-4">
                                <div className="flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-primary" />
                                    <span className="text-white font-medium">${campaign.budget}</span> Budget
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-primary" />
                                    Due <span className="text-white font-medium">{new Date(campaign.deadline).toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4 text-primary" />
                                    <span className="text-white font-medium">{applications?.length || 0}</span> Applications
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Applications List */}
                    <h2 className="text-xl font-bold text-white mb-6">Applications</h2>

                    {enrichedApplications && enrichedApplications.length > 0 ? (
                        <div className="space-y-4">
                            {enrichedApplications.map((app) => (
                                <div key={app.id} className="bg-card border border-white/10 rounded-xl p-6 flex flex-col md:flex-row items-center gap-6 hover:border-white/20 transition-colors">

                                    {/* Creator Info */}
                                    <div className="flex items-center gap-4 min-w-[250px]">
                                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white/10">
                                            {app.profiles?.avatar_url && (
                                                <Image src={app.profiles.avatar_url} alt={app.profiles.username} fill className="object-cover" />
                                            )}
                                        </div>
                                        <div>
                                            <Link href={`/creators/${app.profiles?.id}`} className="text-white font-bold hover:underline">
                                                {app.profiles?.full_name || 'Anonymous Creator'}
                                            </Link>
                                            <p className="text-sm text-muted-foreground">@{app.profiles?.username}</p>
                                        </div>
                                    </div>

                                    {/* Pitch */}
                                    <div className="flex-1 text-sm bg-white/5 p-4 rounded-lg">
                                        <p className="text-muted-foreground italic">"{app.pitch}"</p>
                                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                            <span>Proposed Rate: <strong className="text-white">${app.proposed_rate}</strong></span>
                                            <span>•</span>
                                            <span>Turnaround: <strong className="text-white">{app.turnaround_time} days</strong></span>
                                        </div>
                                    </div>

                                    {/* Action Buttons (Client Component) */}
                                    <div className="flex flex-col gap-2 min-w-[140px]">
                                        <ApplicationStatusBadge applicationId={app.id} initialStatus={app.status} />
                                    </div>

                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 rounded-2xl border border-dashed border-white/10 bg-white/5 text-muted-foreground">
                            No applications yet.
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
