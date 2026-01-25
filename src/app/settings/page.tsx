import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import SettingsClient from './settings-client';

export default async function SettingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('email_notifications')
        .eq('id', user.id)
        .single();

    const initialEmailNotifications = profile?.email_notifications ?? true;

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>
                    <SettingsClient initialEmailNotifications={initialEmailNotifications} />
                </div>
            </main>
        </>
    );
}
