'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, Heart, MessageCircle, Share2, Globe, Pencil, Check, Loader2 } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

interface PortfolioItem {
    id: string;
    user_id: string;
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
    description?: string;
    likes_count?: number;
}

export default function PortfolioGrid({ items, currentUserId, creatorProfile }: { items: PortfolioItem[], currentUserId?: string, creatorProfile?: any }) {
    const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editDescription, setEditDescription] = useState('');
    const [saving, setSaving] = useState(false);

    const supabase = createClient();
    const router = useRouter();

    const handleSelect = (item: PortfolioItem) => {
        setSelectedItem(item);
        setEditDescription(item.description || '');
        setIsEditing(false);
    };

    const handleSaveDescription = async () => {
        if (!selectedItem) return;
        try {
            setSaving(true);
            const { error } = await supabase
                .from('posts')
                .update({ description: editDescription })
                .eq('id', selectedItem.id);

            if (error) throw error;

            // Update local state immediately
            setSelectedItem({ ...selectedItem, description: editDescription });
            setIsEditing(false);

            // Refresh server data
            router.refresh();
        } catch (error) {
            console.error('Failed to update description:', error);
            alert('Failed to save description');
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <div className="grid grid-cols-3 gap-1 md:gap-8">
                {items.map((item, i) => (
                    <div
                        key={i}
                        className="aspect-square relative group bg-card cursor-pointer overflow-hidden rounded-md"
                        onClick={() => handleSelect(item)}
                    >
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center text-white font-bold gap-4 backdrop-blur-sm">
                            <span className="flex items-center gap-1"><Heart className="w-5 h-5 fill-white" /> {item.likes_count || 0}</span>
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
                        <div className="w-full md:w-[350px] flex flex-col border-l border-white/10 bg-[#0C0C0C]">
                            {/* Header */}
                            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white/10 overflow-hidden relative border border-white/10">
                                        {creatorProfile?.avatar_url ? (
                                            <Image
                                                src={creatorProfile.avatar_url}
                                                alt={creatorProfile.full_name || 'Creator'}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 bg-gradient-to-tr from-primary to-blue-600"></div>
                                        )}
                                    </div>
                                    <span className="font-semibold text-white text-sm">
                                        {creatorProfile?.full_name || creatorProfile?.username || 'Creator Post'}
                                    </span>
                                </div>
                                <button className="text-muted-foreground hover:text-white">
                                    <Share2 className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Description Area */}
                            <div className="flex-1 p-4 overflow-y-auto">
                                <div className="mb-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-semibold text-primary text-sm">Description</span>
                                        {currentUserId === selectedItem.user_id && !isEditing && (
                                            <button
                                                onClick={() => setIsEditing(true)}
                                                className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 hover:bg-white/10 px-2 py-1 rounded transition-colors"
                                            >
                                                <Pencil className="w-3 h-3" /> Edit
                                            </button>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <div className="space-y-3">
                                            <textarea
                                                value={editDescription}
                                                onChange={(e) => setEditDescription(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-primary min-h-[100px]"
                                                placeholder="Enter description..."
                                            />
                                            <div className="flex gap-2 justify-end">
                                                <button
                                                    onClick={() => setIsEditing(false)}
                                                    className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-white transition-colors"
                                                    disabled={saving}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSaveDescription}
                                                    disabled={saving}
                                                    className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded hover:bg-primary/90 transition-colors"
                                                >
                                                    {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                                    Save
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-sm text-white leading-relaxed whitespace-pre-wrap">
                                            {selectedItem.description || <span className="text-muted-foreground italic">No description provided.</span>}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-4 border-t border-white/10 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-4">
                                        <button className="text-white hover:text-red-500 transition-colors group">
                                            <Heart className="w-6 h-6 group-active:scale-95 transition-transform" />
                                        </button>
                                        <button className="text-white hover:text-blue-500 transition-colors">
                                            <Share2 className="w-6 h-6" />
                                        </button>
                                    </div>
                                </div>
                                <div className="text-sm font-semibold text-white">
                                    {selectedItem.likes_count || 0} likes
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
