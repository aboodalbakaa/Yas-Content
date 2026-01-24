'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, Heart, MessageCircle, Share2, Globe } from 'lucide-react';

interface PortfolioItem {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
    description?: string; // Future proofing
}

export default function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
    const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

    return (
        <>
            <div className="grid grid-cols-3 gap-1 md:gap-8">
                {items.map((item, i) => (
                    <div
                        key={i}
                        className="aspect-square relative group bg-card cursor-pointer overflow-hidden rounded-md"
                        onClick={() => setSelectedItem(item)}
                    >
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center text-white font-bold gap-4 backdrop-blur-sm">
                            <span className="flex items-center gap-1"><Heart className="w-5 h-5 fill-white" /> 154</span>
                            <span className="flex items-center gap-1"><MessageCircle className="w-5 h-5 fill-white" /> 21</span>
                        </div>

                        {/* Media */}
                        {item.type === 'video' ? (
                            <div className="w-full h-full bg-black">
                                <video
                                    src={item.url}
                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                    muted
                                    playsInline
                                    onMouseOver={e => e.currentTarget.play()}
                                    onMouseOut={e => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                                />
                                <div className="absolute top-2 right-2 p-1 bg-black/50 rounded-full">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" /></svg>
                                </div>
                            </div>
                        ) : (
                            <Image
                                src={item.thumbnail || item.url}
                                alt="Portfolio"
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        )}
                    </div>
                ))}
            </div>

            {/* Modal */}
            {selectedItem && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200"
                    onClick={() => setSelectedItem(null)}
                >
                    <button
                        onClick={() => setSelectedItem(null)}
                        className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div
                        className="bg-[#0C0C0C] border border-white/10 rounded-2xl overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Media Section */}
                        <div className="flex-1 relative bg-black flex items-center justify-center aspect-square md:aspect-auto min-h-[400px]">
                            {selectedItem.type === 'video' ? (
                                <video controls className="max-w-full max-h-full" src={selectedItem.url} />
                            ) : (
                                <div className="relative w-full h-full">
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
                        <div className="w-full md:w-[350px] flex flex-col border-l border-white/10">
                            {/* Header */}
                            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden relative">
                                        <div className="absolute inset-0 bg-gradient-to-tr from-primary to-blue-600"></div>
                                    </div>
                                    <span className="font-semibold text-white text-sm">Creator Post</span>
                                </div>
                                <button className="text-muted-foreground hover:text-white">
                                    <Share2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Comments/Desc Area */}
                            <div className="flex-1 p-4 overflow-y-auto">
                                <p className="text-sm text-white mb-2">
                                    <span className="font-semibold mr-2">Creator</span>
                                    {selectedItem.description || "Checking out this awesome product! #ugc #contentcreator"}
                                </p>
                                <p className="text-xs text-muted-foreground mb-4">2 days ago</p>
                            </div>

                            {/* Actions */}
                            <div className="p-4 border-t border-white/10 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-4">
                                        <button className="text-white hover:text-red-500 transition-colors"><Heart className="w-6 h-6" /></button>
                                        <button className="text-white hover:text-primary transition-colors"><MessageCircle className="w-6 h-6" /></button>
                                        <button className="text-white hover:text-primary transition-colors"><Globe className="w-6 h-6" /></button>
                                    </div>
                                    <button className="text-white hover:text-blue-500 transition-colors">
                                        <Share2 className="w-6 h-6" />
                                    </button>
                                </div>
                                <div className="text-sm font-semibold text-white">154 likes</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
