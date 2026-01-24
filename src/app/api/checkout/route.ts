import { createClient } from '@/utils/supabase/server';
import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { campaignId } = await req.json();
        const supabase = await createClient();

        // 1. Get Campaign Details (Budget)
        const { data: campaign } = await supabase
            .from('campaigns')
            .select('*')
            .eq('id', campaignId)
            .single();

        if (!campaign) {
            return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
        }

        // 2. Determine Budget (Fallback to $50 if not numeric or missing)
        // Assuming budget string like "$100" or "100"
        let amount = 50;
        if (campaign.budget) {
            const numeric = parseInt(campaign.budget.replace(/[^0-9]/g, ''));
            if (!isNaN(numeric) && numeric > 0) {
                amount = numeric;
            }
        }

        // 3. Create Stripe Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `Campaign: ${campaign.title}`,
                            description: 'Campaign Budget / Platform Fee',
                            images: campaign.cover_image ? [campaign.cover_image] : [],
                        },
                        unit_amount: amount * 100, // cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/checkout/success?session_id={CHECKOUT_SESSION_ID}&campaign_id=${campaignId}`,
            cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/brand/dashboard`,
            metadata: {
                campaignId: campaignId,
            },
        });

        return NextResponse.json({ url: session.url });

    } catch (error: any) {
        console.error('Stripe Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
