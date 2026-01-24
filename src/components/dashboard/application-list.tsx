'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, CheckCircle, XCircle, Calendar, ArrowRight, Filter } from 'lucide-react';
import { format } from 'date-fns';

type Application = {
    id: string;
    status: string;
    rate: string;
    pitch: string;
    created_at: string;
    campaigns: {
        id: string;
        title: string;
        cover_image: string;
        brand_name: string;
        budget: string;
    } | null; // Join result might be null if campaign deleted, though unlikely with FKs
};

export default function ApplicationList({ applications }: { applications: Application[] }) {
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

    const filteredApps = applications.filter(app =>
        filter === 'all' ? true : app.status === filter
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-green-500/10 text-green-400 border-green-500/20';
            case 'rejected': return 'bg-red-500/10 text-red-400 border-red-500/20';
            default: return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'approved': return <CheckCircle className="h-3.5 w-3.5 mr-1.5" />;
            case 'rejected': return <XCircle className="h-3.5 w-3.5 mr-1.5" />;
            default: return <Clock className="h-3.5 w-3.5 mr-1.5" />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Tabs / Filter */}
            <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
                {['all', 'pending', 'approved', 'rejected'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab as any)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === tab
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-muted-foreground hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="space-y-4">
                {filteredApps.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/5">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                            <Filter className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">No {filter !== 'all' ? filter : ''} applications</h3>
                        <p className="text-muted-foreground mb-6">
                            {filter === 'all'
                                ? "You haven't applied to any campaigns yet."
                                : `You don't have any ${filter} applications at the moment.`}
                        </p>
                        <Link
                            href="/campaigns"
                            className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-primary/90 hover:scale-[1.02]"
                        >
                            Browse Campaigns
                        </Link>
                    </div>
                ) : (
                    filteredApps.map((app) => (
                        <Link
                            href={`/campaigns/${app.campaigns?.id}`}
                            key={app.id}
                            className="group block"
                        >
                            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card p-5 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                                    {/* Image */}
                                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-white/10 relative">
                                        {app.campaigns?.cover_image ? (
                                            <img
                                                src={app.campaigns.cover_image}
                                                alt={app.campaigns.title}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">No Img</div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4 mb-2">
                                            <div>
                                                <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors truncate">
                                                    {app.campaigns?.title || 'Unknown Campaign'}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {app.campaigns?.brand_name} • {app.campaigns?.budget}
                                                </p>
                                            </div>
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                                                {getStatusIcon(app.status)}
                                                {app.status.toUpperCase()}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-6 text-sm">
                                            <div className="flex items-center text-muted-foreground">
                                                <span className="text-white font-medium mr-2">{app.rate || 'N/A'}</span>
                                                <span className="text-xs">Proposed</span>
                                            </div>
                                            <div className="flex items-center text-muted-foreground">
                                                <Calendar className="h-3.5 w-3.5 mr-1.5" />
                                                <span className="text-xs">
                                                    Applied {format(new Date(app.created_at), 'MMM d, yyyy')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="hidden sm:flex items-center text-muted-foreground group-hover:text-primary transition-colors pl-4 border-l border-white/10">
                                        <ArrowRight className="h-5 w-5" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
