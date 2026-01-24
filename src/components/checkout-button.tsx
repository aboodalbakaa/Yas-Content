'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function CheckoutButton({ campaignId }: { campaignId: string }) {
    const [loading, setLoading] = useState(false);

    const handleCheckout = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ campaignId }),
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert('Payment error: ' + (data.error || 'Unknown'));
                setLoading(false);
            }
        } catch (e) {
            alert('Failed to connect to server');
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleCheckout}
            disabled={loading}
            className="w-full rounded-xl bg-green-600 py-4 text-center font-bold text-white transition-all hover:bg-green-700 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Pay Now'}
        </button>
    );
}
