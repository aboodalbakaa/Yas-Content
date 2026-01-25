'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function ApplicationStatusBadge({ applicationId, initialStatus }: { applicationId: string, initialStatus: string }) {
    const [status, setStatus] = useState(initialStatus);
    const [loading, setLoading] = useState(false);
    const supabase = createClient();

    const updateStatus = async (newStatus: string) => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('applications')
                .update({ status: newStatus })
                .eq('id', applicationId);

            if (error) throw error;
            setStatus(newStatus);
        } catch (error) {
            console.error('Error updating status:', error);
            alert(`Failed to update status: ${(error as any).message || error}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />;
    }

    if (status === 'approved') {
        return (
            <div className="flex items-center gap-2 text-green-500 font-bold bg-green-500/10 px-4 py-2 rounded-full justify-center">
                <CheckCircle2 className="w-5 h-5" />
                Approved
            </div>
        );
    }

    if (status === 'rejected') {
        return (
            <div className="flex items-center gap-2 text-red-500 font-bold bg-red-500/10 px-4 py-2 rounded-full justify-center">
                <XCircle className="w-5 h-5" />
                Rejected
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <button
                onClick={() => updateStatus('rejected')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors text-xs font-bold"
            >
                <XCircle className="w-4 h-4" /> Reject
            </button>
            <button
                onClick={() => updateStatus('approved')}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors text-xs font-bold shadow-lg shadow-green-500/20"
            >
                <CheckCircle2 className="w-4 h-4" /> Approve
            </button>
        </div>
    );
}
