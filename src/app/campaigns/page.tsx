import { createClient } from '@/utils/supabase/server';
import CampaignCard from '@/components/campaign-card';
import Navbar from '@/components/navbar';

export default async function CampaignsPage() {
    const supabase = await createClient();
    const { data: campaigns } = await supabase.from('campaigns').select('*').order('created_at', { ascending: false });

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-transparent pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground">Explore Campaigns</h1>
                            <p className="mt-2 text-muted-foreground">
                                Find the perfect brand collaboration for your audience.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button className="rounded-lg bg-card px-4 py-2 text-sm font-medium text-foreground border border-border hover:bg-accent hover:text-accent-foreground transition-colors">
                                Filter
                            </button>
                            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
                                Newest First
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {campaigns?.map((campaign) => (
                            <CampaignCard
                                key={campaign.id}
                                id={campaign.id}
                                title={campaign.title}
                                brand_name={campaign.brand_name}
                                budget={campaign.budget || 'TBD'}
                                cover_image={campaign.cover_image || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80'}
                                status={campaign.status as any}
                            />
                        ))}

                        {(!campaigns || campaigns.length === 0) && (
                            <div className="col-span-full py-20 text-center">
                                <p className="text-muted-foreground">No campaigns found at the moment.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
