'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import NavbarClient from '@/components/navbar-client';
import Link from 'next/link';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function ManageCampaignPage() {
    const params = useParams();
    const id = params?.id as string;
    const supabase = createClient();

    const [campaign, setCampaign] = useState<any>(null);
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!id) return;
        setLoading(true);

        const { data: campaignData, error: campError } = await supabase
            .from('campaigns')
            .select('*')
            .eq('id', id)
            .single();

        if (campError) {
            alert('Error fetching campaign');
            setLoading(false);
            return;
        }
        setCampaign(campaignData);

        const { data: appsData, error: appsError } = await supabase
            .from('applications')
            .select('*, profiles:user_id(email, full_name)') // We need to check if profiles table has full_name usage or not
            .eq('campaign_id', id)
            .order('created_at', { ascending: false });

        // Note: If RLS prevents seeing profiles, we might need to adjust policies.
        // For now assuming public profiles or brands can read basic profile info.
        setApplications(appsData || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const updateStatus = async (appId: string, status: string) => {
        const { error } = await supabase
            .from('applications')
            .update({ status })
            .eq('id', appId);

        if (error) {
            alert('Error updating status: ' + error.message);
        } else {
            // Optimistic update
            setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
        }
    };

    if (loading) return <div className="min-h-screen bg-background pt-24 text-center text-white">Loading...</div>;
    if (!campaign) return <div className="min-h-screen bg-background pt-24 text-center text-white">Campaign not found</div>;

    return (
        <>
            <NavbarClient user={null} role="brand" />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link href="/brand/dashboard" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                        <div>
                            <span className="text-sm font-medium text-primary mb-1 block">Managing Campaign</span>
                            <h1 className="text-3xl font-bold text-white">{campaign.title}</h1>
                        </div>
                        <div className="flex gap-4">
                            <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-center">
                                <p className="text-xs text-muted-foreground uppercase">Platform</p>
                                <p className="font-semibold text-white">{campaign.platform || 'N/A'}</p>
                            </div>
                            <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-center">
                                <p className="text-xs text-muted-foreground uppercase">Type</p>
                                <p className="font-semibold text-white">{campaign.content_type || 'N/A'}</p>
                            </div>
                            <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-center">
                                <p className="text-xs text-muted-foreground uppercase">Budget</p>
                                <p className="font-semibold text-white">{campaign.budget}</p>
                            </div>
                            <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-center">
                                <p className="text-xs text-muted-foreground uppercase">Applicants</p>
                                <p className="font-semibold text-white">{applications.length}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold text-white mb-4">Applications</h2>

                        {applications.length === 0 && (
                            <div className="p-8 text-center border border-white/10 rounded-xl bg-white/5 text-muted-foreground">
                                No applications yet.
                            </div>
                        )}

                        {applications.map((app) => (
                            <div key={app.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-white/10 bg-card p-6 shadow-sm">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-semibold text-white">
                                            {/* @ts-ignore */}
                                            {app.profiles?.full_name || app.profiles?.email || 'Creator'}
                                        </h3>
                                        <span className={`px-2 py-0.5 rounded textxs font-medium border ${app.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                            app.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                                                'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                                            }`}>
                                            {app.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">"{app.pitch}"</p>
                                    <p className="text-xs text-muted-foreground">Proposed Rate: <span className="text-white">{app.rate || 'N/A'}</span></p>
                                </div>

                                {app.status === 'pending' && (
                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <button
                                            onClick={() => updateStatus(app.id, 'rejected')}
                                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-colors"
                                        >
                                            <X className="h-4 w-4" />
                                            Reject
                                        </button>
                                        <button
                                            onClick={() => updateStatus(app.id, 'approved')}
                                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm font-medium transition-colors shadow-lg shadow-green-900/20"
                                        >
                                            <Check className="h-4 w-4" />
                                            Accept
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </>
    );
}
