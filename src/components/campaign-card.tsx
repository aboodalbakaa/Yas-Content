'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

interface CampaignPropTypes {
    id: string;
    title: string;
    brand_name: string;
    budget: string | number;
    cover_image: string;
    status: 'open' | 'closed' | 'reviewing';
}

export default function CampaignCard({ id, title, brand_name, budget, cover_image, status }: CampaignPropTypes) {
    const [imgSrc, setImgSrc] = useState(cover_image || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=60');

    const formatBudget = (val: string | number) => {
        const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.-]+/g, '')) : val;
        if (isNaN(num)) return val;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(num);
    };

    return (
        <Link href={`/campaigns/${id}`} className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-all hover:border-primary/50 hover:bg-white/10 hover:shadow-lg hover:shadow-primary/20">
            <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
                <Image
                    src={imgSrc}
                    alt={title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={() => setImgSrc('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=60')}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-4 right-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-md ${status === 'open' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                        status === 'reviewing' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                            'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </span>
                </div>
            </div>

            <div className="p-5">
                <div className="mb-2 text-xs font-medium text-primary uppercase tracking-wider">{brand_name}</div>
                <h3 className="mb-2 text-lg font-semibold text-white group-hover:text-primary transition-colors line-clamp-1">{title}</h3>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground mb-0.5">Budget</span>
                        <span className="text-sm font-medium text-white">{formatBudget(budget)}</span>
                    </div>
                    <button className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary hover:text-white">
                        View Details
                    </button>
                </div>
            </div>
        </Link>
    );
}
