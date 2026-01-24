import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch applications with campaign details
    const { data: applications } = await supabase
        .from('applications')
        .select('*, campaigns(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Creator Dashboard</h1>
                    <p className="text-muted-foreground mb-8">Manage your campaign applications.</p>

                    <div className="space-y-4">
                        {applications?.map((app) => (
                            <div key={app.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm hover:border-white/20 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-16 overflow-hidden rounded-lg bg-white/10">
                                        {/* @ts-ignore */}
                                        {app.campaigns?.cover_image && (
                                            <img
                                                // @ts-ignore
                                                src={app.campaigns.cover_image}
                                                alt="Campaign"
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div>
                                        {/* @ts-ignore */}
                                        <h3 className="font-semibold text-white">{app.campaigns?.title}</h3>
                                        <p className="text-sm text-muted-foreground">Pitch: {app.pitch?.substring(0, 50)}...</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className={`rounded-full px-3 py-1 text-xs font-medium border ${app.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                            app.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                                                'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                                        }`}>
                                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                                    </span>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-white">{app.rate || 'No rate'}</p>
                                        <p className="text-xs text-muted-foreground">Proposed</p>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {(!applications || applications.length === 0) && (
                            <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center">
                                <p className="text-muted-foreground">You haven't applied to any campaigns yet.</p>
                                <a href="/campaigns" className="mt-4 inline-block text-primary hover:underline">Browse Campaigns</a>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
