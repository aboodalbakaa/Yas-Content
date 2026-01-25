import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import NotificationsList from '@/components/notifications-list';
import { Bell } from 'lucide-react';

export default async function NotificationsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const { data: notifications } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                            <Bell className="w-8 h-8 text-primary" />
                            Notifications
                        </h1>
                    </div>
                    <NotificationsList initialNotifications={notifications || []} userId={user.id} />
                </div>
            </main>
        </>
    );
}
