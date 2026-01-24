import { createClient } from '@/utils/supabase/server';
import Navbar from '@/components/navbar';
import { redirect } from 'next/navigation';
import CheckoutButton from '@/components/checkout-button'; // Client Component we will make

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: campaign } = await supabase
        .from('campaigns')
        .select('*')
        .eq('id', id)
        .single();

    if (!campaign) redirect('/brand/dashboard');

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12 flex items-center justify-center">
                <div className="w-full max-w-md p-6 rounded-2xl border border-white/10 bg-card shadow-2xl">
                    <div className="text-center mb-6">
                        <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4 text-green-400 text-2xl">
                            $
                        </div>
                        <h1 className="text-2xl font-bold text-white">Confirm Payment</h1>
                        <p className="text-muted-foreground">Secure secure payment via Stripe</p>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-muted-foreground">Item</span>
                            <span className="text-white font-medium">Campaign Post</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-muted-foreground">Campaign</span>
                            <span className="text-white font-medium truncate max-w-[150px]">{campaign.title}</span>
                        </div>
                        <div className="flex justify-between py-2 text-lg font-bold">
                            <span className="text-white">Total</span>
                            <span className="text-green-400">{campaign.budget || '$50.00'}</span>
                        </div>
                    </div>

                    <CheckoutButton campaignId={id} />
                </div>
            </main>
        </>
    );
}
