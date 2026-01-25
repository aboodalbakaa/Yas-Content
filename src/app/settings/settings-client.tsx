'use client';

import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsClient({
    initialEmailNotifications
}: {
    initialEmailNotifications: boolean
}) {
    const [emailNotifications, setEmailNotifications] = useState(initialEmailNotifications);
    const router = useRouter();
    const supabase = createClient();

    const [password, setPassword] = useState('');
    const [loadingPassword, setLoadingPassword] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);

    // Fetch email on mount
    useEffect(() => {
        const fetchEmail = async () => {
            const { data } = await supabase.auth.getUser();
            setUserEmail(data.user?.email || null);
        };
        fetchEmail();
    }, []);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingPassword(true);
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
            alert('Error: ' + error.message);
        } else {
            alert('Password updated successfully!');
            setPassword('');
        }
        setLoadingPassword(false);
    };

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
        <div className="space-y-6">
            {/* Account Info */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <h2 className="text-xl font-bold text-white mb-4">Account</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Email Address</label>
                        <input
                            disabled
                            value={userEmail || 'Loading...'}
                            className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white/50 cursor-not-allowed"
                        />
                    </div>
                </div>
            </div>

            {/* Notifications */}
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

            {/* Security */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/5">
                <h2 className="text-xl font-bold text-white mb-4">Security</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-white mb-1">Change Password</label>
                        <input
                            type="password"
                            required
                            placeholder="New Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loadingPassword || !password}
                        className="rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50"
                    >
                        {loadingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}
