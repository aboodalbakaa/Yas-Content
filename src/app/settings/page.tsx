'use client';

import { createClient } from '@/utils/supabase/client';
import { useEffect, useState } from 'react';
import Navbar from '@/components/navbar';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        async function loadSettings() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('email_notifications')
                .eq('id', user.id)
                .single();

            if (profile) {
                setEmailNotifications(profile.email_notifications ?? true);
            }
            setLoading(false);
        }
        loadSettings();
    }, [router, supabase]);

    const handleToggle = async (enabled: boolean) => {
        setEmailNotifications(enabled);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase
                .from('profiles')
                .update({ email_notifications: enabled })
                .eq('id', user.id);
        }
    };

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

                    <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                        <h2 className="text-xl font-bold text-white mb-4">Notifications</h2>

                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-white font-medium">Email Notifications</h3>
                                <p className="text-sm text-muted-foreground">Get notified when you receive new messages</p>
                            </div>

                            <button
                                onClick={() => handleToggle(!emailNotifications)}
                                className={`
                                    w-12 h-6 rounded-full transition-colors relative
                                    ${emailNotifications ? 'bg-primary' : 'bg-white/20'}
                                `}
                            >
                                <div
                                    className={`
                                        absolute top-1 w-4 h-4 bg-white rounded-full transition-transform
                                        ${emailNotifications ? 'left-7' : 'left-1'}
                                    `}
                                />
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 text-center text-sm text-muted-foreground">
                        <p>More settings coming soon.</p>
                    </div>
                </div>
            </main>
        </>
    );
}
