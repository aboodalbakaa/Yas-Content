'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

interface ApplyModalProps {
    campaignId: string;
    campaignTitle: string;
    campaignOwnerId: string;
    isOpen: boolean;
    onClose: () => void;
    userId?: string;
}

export default function ApplyModal({ campaignId, campaignTitle, campaignOwnerId, isOpen, onClose, userId }: ApplyModalProps) {
    const [pitch, setPitch] = useState('');
    const [rate, setRate] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) {
            router.push('/login');
            return;
        }

        setLoading(true);
        const { error } = await supabase.from('applications').insert({
            campaign_id: campaignId,
            user_id: userId,
            pitch,
            rate,
        });

        if (error) {
            alert('Error applying: ' + error.message);
        } else {
            // Send Notification to Campaign Owner
            await supabase.from('notifications').insert({
                user_id: campaignOwnerId,
                type: 'application',
                title: 'New Application',
                content: `You have a new application for ${campaignTitle}`,
                link: `/dashboard`, // Link to dashboard where they can approve
                is_read: false
            });

            alert('Application sent!');
            onClose();
            router.push('/dashboard');
        }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-card p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white">Apply to {campaignTitle}</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-white">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-2">Why are you a good fit?</label>
                        <textarea
                            required
                            rows={4}
                            className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            placeholder="I love this brand because..."
                            value={pitch}
                            onChange={(e) => setPitch(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-2">Proposed Rate (Optional)</label>
                        <input
                            type="text"
                            className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            placeholder="$500"
                            value={rate}
                            onChange={(e) => setRate(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-white hover:bg-white/10"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 rounded-xl bg-primary py-3 text-sm font-medium text-white shadow-lg shadow-primary/25 hover:bg-primary/90"
                        >
                            {loading ? 'Sending...' : 'Send Application'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
