import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import ApplicationList from '@/components/dashboard/application-list';

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch profile to check role
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profile && profile.role === 'brand') {
        redirect('/brand/dashboard');
    }

    // Fetch applications with campaign details
    const { data: applications } = await supabase
        .from('applications')
        .select('*, campaigns(*)')
        .eq('creator_id', user.id) // Corrected from user_id to creator_id for clarity, though schema might use creator_id
        .order('created_at', { ascending: false });

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-transparent pt-24 pb-12">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Creator Dashboard</h1>
                    <p className="text-muted-foreground mb-8">Manage your campaign applications.</p>

                    {/* @ts-ignore */}
                    <ApplicationList applications={applications || []} />
                </div>
            </main>
        </>
    );
}
