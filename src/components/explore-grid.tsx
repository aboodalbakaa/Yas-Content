'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, Heart, MessageCircle, Share2, Globe, User } from 'lucide-react';
import Link from 'next/link';

export interface ExploreItem {
    id: string; // Add ID for unique keys
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
    description?: string;
    created_at: string;
    owner: {
        id: string;
        username: string;
        full_name: string;
        avatar_url: string | null;
    }
}

export default function ExploreGrid({ items }: { items: ExploreItem[] }) {
    const [selectedItem, setSelectedItem] = useState<ExploreItem | null>(null);

    return (
        <>
            <div className="masonry-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 md:gap-6 auto-rows-max">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="aspect-[4/5] relative group bg-card cursor-pointer overflow-hidden rounded-xl break-inside-avoid mb-6 border border-white/5 hover:border-white/20 transition-all hover:scale-[1.02] shadow-sm hover:shadow-xl shadow-black/40"
                        onClick={() => setSelectedItem(item)}
                    >
                        {/* Overlay with Author Info */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10 flex flex-col justify-end p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full overflow-hidden border border-white/20 relative bg-white/10">
                                    {item.owner.avatar_url ? (
                                        <Image src={item.owner.avatar_url} alt={item.owner.username} fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-primary"><User className="w-3 h-3 text-white" /></div>
                                    )}
                                </div>
                                <span className="text-xs font-bold text-white truncate shadow-black drop-shadow-md">@{item.owner.username}</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs font-medium text-white/90">
                                <span className="flex items-center gap-1"><Heart className="w-3 h-3 fill-white/80" /> 2.4k</span>
                                <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3 fill-white/80" /> 48</span>
                            </div>
                        </div>

                        {/* Media */}
                        {item.type === 'video' ? (
                            <div className="w-full h-full bg-black">
                                <video
                                    src={item.url}
                                    className="w-full h-full object-cover"
                                    muted
                                    loop
                                    playsInline
                                    onMouseOver={e => e.currentTarget.play()}
                                    onMouseOut={e => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                                />
                                <div className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md rounded-full border border-white/10">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" /></svg>
                                </div>
                            </div>
                        ) : (
                            <Image
                                src={item.thumbnail || item.url}
                                alt="Content"
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* View Modal */}
            {selectedItem && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-0 sm:p-4 animate-in fade-in duration-200"
                    onClick={() => setSelectedItem(null)}
                >
                    <button
                        onClick={() => setSelectedItem(null)}
                        className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div
                        className="bg-[#0C0C0C] border border-white/10 sm:rounded-2xl overflow-hidden w-full h-full sm:h-auto sm:max-h-[90vh] max-w-6xl flex flex-col md:flex-row shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Media Section */}
                        <div className="flex-1 relative bg-black flex items-center justify-center min-vh-[50vh] md:min-h-[500px]">
                            {selectedItem.type === 'video' ? (
                                <video controls autoPlay className="max-w-full max-h-[80vh] w-auto h-auto object-contain" src={selectedItem.url} />
                            ) : (
                                <div className="relative w-full h-full min-h-[50vh]">
                                    <Image
                                        src={selectedItem.url}
                                        alt="Post content"
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Details Sidebar */}
                        <div className="w-full md:w-[400px] flex flex-col border-l border-white/10 bg-[#0C0C0C]">
                            {/* Header */}
                            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                                <Link href={`/creators/${selectedItem.owner.id}`} className="flex items-center gap-3 hover:bg-white/5 p-2 -ml-2 rounded-lg transition-colors group">
                                    <div className="w-10 h-10 rounded-full bg-white/10 overflow-hidden relative border border-white/10 group-hover:border-primary/50 transition-colors">
                                        {selectedItem.owner.avatar_url ? (
                                            <Image src={selectedItem.owner.avatar_url} alt={selectedItem.owner.username} fill className="object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-primary"><User className="w-5 h-5 text-white" /></div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white text-sm group-hover:text-primary transition-colors">{selectedItem.owner.full_name}</div>
                                        <div className="text-xs text-muted-foreground">@{selectedItem.owner.username}</div>
                                    </div>
                                </Link>
                                <button className="text-muted-foreground hover:text-white transition-colors">
                                    <Share2 className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Comments/Desc Area */}
                            <div className="flex-1 p-6 overflow-y-auto">
                                <p className="text-base text-white/90 leading-relaxed mb-4">
                                    {selectedItem.description || "Checking out this awesome product! The quality is amazing and I can't wait to share more with you guys. #ugc #contentcreator #collab"}
                                </p>
                                <p className="text-xs text-muted-foreground mb-6 uppercase tracking-wider font-semibold">
                                    {new Date(selectedItem.created_at).toLocaleDateString()}
                                </p>

                                <div className="space-y-4 pt-6 border-t border-white/5">
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">M</div>
                                        <div className="text-sm">
                                            <span className="font-bold text-white mr-2">Mike Brand</span>
                                            <span className="text-muted-foreground">Love this style! DM sent.</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">A</div>
                                        <div className="text-sm">
                                            <span className="font-bold text-white mr-2">Agency_One</span>
                                            <span className="text-muted-foreground">Great work 🔥</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-4 border-t border-white/10">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex gap-6">
                                        <button className="text-white hover:text-red-500 transition-colors transform hover:scale-110 active:scale-95"><Heart className="w-7 h-7" /></button>
                                        <button className="text-white hover:text-primary transition-colors transform hover:scale-110 active:scale-95"><MessageCircle className="w-7 h-7" /></button>
                                        <button className="text-white hover:text-primary transition-colors transform hover:scale-110 active:scale-95"><Globe className="w-7 h-7" /></button>
                                    </div>
                                </div>
                                <div className="text-sm font-bold text-white mb-2">2,451 likes</div>
                                <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Post details</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
