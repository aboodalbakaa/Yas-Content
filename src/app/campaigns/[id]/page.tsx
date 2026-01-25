'use client';

import { createClient } from '@/utils/supabase/client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Calendar, CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import ApplyModal from '@/components/apply-modal';
import NavbarClient from '@/components/navbar-client';
import { User } from '@supabase/supabase-js';

// Convert to Client Component for interactivity
export default function CampaignDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const [campaign, setCampaign] = useState<any>(null);
    const [user, setUser] = useState<User | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [existingApplication, setExistingApplication] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);

    useEffect(() => {
        params.then(setResolvedParams);
    }, [params]);

    useEffect(() => {
        if (!resolvedParams) return;

        const fetchData = async () => {
            const supabase = createClient();
            const { data: campaignData } = await supabase.from('campaigns').select('*').eq('id', resolvedParams.id).single();
            const { data: { user } } = await supabase.auth.getUser();

            setCampaign(campaignData);
            setUser(user);

            setCampaign(campaignData);
            setUser(user);

            if (user) {
                // Fetch profile to get role
                const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
                setUserRole(profile?.role || null);

                if (campaignData) {
                    const { data: application } = await supabase
                        .from('applications')
                        .select('*')
                        .eq('campaign_id', campaignData.id)
                        .eq('user_id', user.id)
                        .single();
                    setExistingApplication(application);
                }
            }
        };
        fetchData();
    }, [resolvedParams]);

    if (!campaign) {
        return <div className="min-h-screen bg-background pt-24 text-center text-white">Loading...</div>;
    }

    return (
        <>
            <NavbarClient user={user} role={null} />
            <main className="min-h-screen bg-background pb-20">
                <ApplyModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    campaignId={campaign.id}
                    campaignTitle={campaign.title}
                    campaignOwnerId={campaign.user_id}
                    userId={user?.id}
                />

                {/* Hero Section */}
                <div className="relative h-[50vh] w-full">
                    <Image
                        src={campaign.cover_image || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&q=80'}
                        alt={campaign.title}
                        fill
                        className="object-cover"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

                    <div className="absolute bottom-0 left-0 w-full p-6 sm:p-12">
                        <div className="mx-auto max-w-4xl">
                            <Link href="/campaigns" className="mb-6 inline-flex items-center text-sm font-medium text-muted-foreground hover:text-white transition-colors">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Campaigns
                            </Link>

                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <div className="rounded-full bg-primary/20 border border-primary/30 px-3 py-1 text-sm font-medium text-primary backdrop-blur-md">
                                    {campaign.brand_name}
                                </div>
                            </div>

                            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl mb-2">
                                {campaign.title}
                            </h1>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="mx-auto max-w-4xl px-6 -mt-8 relative z-10">
                    <div className="grid gap-8 md:grid-cols-[2fr_1fr]">

                        <div className="space-y-8">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                                <h2 className="text-xl font-semibold text-white mb-4">Campaign Brief</h2>
                                <div className="prose prose-invert max-w-none text-muted-foreground shadow-none">
                                    <p>{campaign.description}</p>
                                </div>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                                <h2 className="text-xl font-semibold text-white mb-4">Requirements & Deliverables</h2>
                                <div className="prose prose-invert max-w-none text-muted-foreground shadow-none whitespace-pre-line">
                                    <p>{campaign.requirements || 'No specific requirements listed.'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="sticky top-24 rounded-2xl border border-white/10 bg-card p-6 shadow-xl ring-1 ring-white/5">
                                <div className="mb-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Platform</span>
                                        <span className="font-medium text-white">{campaign.platform || 'General'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Content Type</span>
                                        <span className="font-medium text-white">{campaign.content_type || 'Custom'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Deadline</span>
                                        <span className="font-medium text-white">{campaign.deadline || 'ASAP'}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                                        <span className="text-muted-foreground">Budget</span>
                                        <span className="text-xl font-bold text-white flex items-center">
                                            {campaign.budget}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {existingApplication ? (
                                        <div className="w-full rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-center">
                                            <div className="flex items-center justify-center gap-2 text-green-400 font-bold mb-2">
                                                <CheckCircle className="w-5 h-5" />
                                                Application Submitted
                                            </div>
                                            <p className="text-sm text-green-400/80 mb-3">
                                                Status: <span className="uppercase font-semibold">{existingApplication.status}</span>
                                            </p>
                                            <div className="text-xs text-muted-foreground bg-black/20 rounded p-2 text-left">
                                                <div className="mb-1"><span className="text-white">Pitch:</span> "{existingApplication.pitch}"</div>
                                                <div><span className="text-white">Rate:</span> ${existingApplication.rate || 'N/A'}</div>
                                            </div>
                                        </div>
                                    ) : campaign?.user_id === user?.id ? (
                                        <div className="space-y-3">
                                            <div className="w-full rounded-xl bg-primary/10 border border-primary/20 p-4 text-center text-primary font-medium">
                                                You are the owner of this campaign.
                                            </div>
                                            <Link
                                                href={`/brand/campaigns/${campaign.id}`}
                                                className="block w-full rounded-xl bg-white/10 border border-white/10 py-3 text-sm font-semibold text-white text-center transition-all hover:bg-white/20"
                                            >
                                                Manage Campaign
                                            </Link>
                                        </div>
                                    ) : userRole === 'brand' && campaign?.user_id !== user?.id ? (
                                        <div className="w-full rounded-xl bg-muted/50 border border-border p-4 text-center text-muted-foreground font-medium">
                                            Brands cannot apply to campaigns.
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setIsModalOpen(true)}
                                            className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            Apply Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </>
    );
}
