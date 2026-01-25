import Navbar from '@/components/navbar';
import Link from 'next/link';
import { Lightbulb, Send, DollarSign, BarChart } from 'lucide-react';

export default function HowItWorksPage() {
    const steps = [
        {
            icon: <Lightbulb className="w-8 h-8 text-primary" />,
            title: "1. Create a Campaign",
            desc: "Define your goals, budget, and requirements. Use our AI tools to refine your brief instantly."
        },
        {
            icon: <Send className="w-8 h-8 text-purple-400" />,
            title: "2. Creators Apply",
            desc: "Qualified creators submit their portfolios. You review and approve the ones that match your vibe."
        },
        {
            icon: <DollarSign className="w-8 h-8 text-green-400" />,
            title: "3. Secure Payment",
            desc: "We hold funds securely. Payments are released to creators only after you approve the content."
        },
        {
            icon: <BarChart className="w-8 h-8 text-orange-400" />,
            title: "4. Get Content",
            desc: "Receive high-quality assets ready for your ads or social channels. Track performance."
        }
    ];

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-transparent pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl font-bold text-white mb-4">How Yas Content Works</h1>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            The simplest way to scale your UGC marketing.
                        </p>
                    </div>

                    <div className="relative max-w-4xl mx-auto">
                        {/* Connecting Line (Desktop) */}
                        <div className="absolute left-[20px] md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/0 via-primary/50 to-primary/0" />

                        <div className="space-y-12">
                            {steps.map((step, i) => (
                                <div key={i} className={`relative flex flex-col md:flex-row items-start md:items-center gap-8 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>

                                    {/* Dot on line */}
                                    <div className="absolute left-[20px] md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-background border-2 border-primary z-10 top-0 md:top-1/2 md:-translate-y-1/2" />

                                    {/* Content Card */}
                                    <div className={`flex-1 pl-12 md:pl-0 w-full md:w-[calc(50%-2rem)]`}>
                                        <div className={`p-6 rounded-2xl border border-white/10 bg-card hover:bg-white/5 transition-colors ${i % 2 === 0 ? 'md:text-right' : 'md:text-left'}`}>
                                            <div className={`mb-4 inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/5 border border-white/10 ${i % 2 === 0 ? 'md:ml-auto' : ''}`}>
                                                {step.icon}
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                                            <p className="text-muted-foreground">{step.desc}</p>
                                        </div>
                                    </div>

                                    {/* Spacer for opposite side */}
                                    <div className="hidden md:block flex-1" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-20 text-center">
                        <Link href="/brand/create" className="rounded-full bg-primary px-10 py-4 text-lg font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary/90 hover:scale-105 transition-all">
                            Start Your First Campaign
                        </Link>
                    </div>
                </div>
            </main>
        </>
    );
}
