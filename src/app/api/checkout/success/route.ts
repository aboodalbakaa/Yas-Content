import { createClient } from '@/utils/supabase/server';
import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';
import { redirect } from 'next/navigation';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session_id');
    const campaignId = searchParams.get('campaign_id');

    if (!sessionId || !campaignId) {
        return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    try {
        // 1. Verify Payment
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status !== 'paid') {
            return NextResponse.json({ error: 'Payment not successful' }, { status: 400 });
        }

        // 2. Update Database
        const supabase = await createClient();
        await supabase
            .from('campaigns')
            .update({
                payment_status: 'paid',
                stripe_payment_id: sessionId
            })
            .eq('id', campaignId);

        // 3. Redirect to Dashboard
    } catch (error) {
        console.error('Success Handler Error:', error);
        return NextResponse.json({ error: 'Failed to process payment' }, { status: 500 });
    }

    redirect('/brand/dashboard?payment=success');
}
