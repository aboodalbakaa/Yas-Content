'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { Plus, Loader2, Image as ImageIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function QuickUpload({ userId, onUploadComplete }: { userId: string, onUploadComplete?: () => void }) {
    const [uploading, setUploading] = useState(false);
    const supabase = createClient();
    const router = useRouter();

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        try {
            setUploading(true);
            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${userId}/portfolio/${Date.now()}.${fileExt}`;

            // 1. Upload File
            const { error: uploadError } = await supabase.storage
                .from('campaigns') // Reusing existing bucket
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('campaigns')
                .getPublicUrl(fileName);

            // 2. Fetch current profile to get existing items
            const { data: profile } = await supabase
                .from('profiles')
                .select('portfolio_items')
                .eq('id', userId)
                .single();

            const currentItems = (profile?.portfolio_items as any[]) || [];

            // 3. Append new item
            const newItems = [...currentItems, {
                type: file.type.startsWith('video') ? 'video' : 'image',
                url: publicUrl,
                thumbnail: publicUrl, // For videos we might want a placeholder or generated thumb later
                description: ''
            }];

            // 4. Update Profile
            const { error: updateError } = await supabase
                .from('profiles')
                .update({
                    portfolio_items: newItems,
                    updated_at: new Date().toISOString()
                })
                .eq('id', userId);

            if (updateError) throw updateError;

            // 5. Refresh
            if (onUploadComplete) onUploadComplete();
            router.refresh();

        } catch (error: any) {
            alert('Upload failed: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="relative inline-block">
            <input
                type="file"
                accept="image/*,video/*"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                onChange={handleFileUpload}
                disabled={uploading}
            />
            <button
                className={`group relative flex items-center gap-3 pl-4 pr-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all duration-300 hover:scale-105 border border-white/20 overflow-hidden ${uploading ? 'opacity-70 cursor-wait' : ''}`}
            >
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 blur-xl"></div>

                {uploading ? (
                    <>
                        <Loader2 className="w-5 h-5 text-white animate-spin relative z-10" />
                        <span className="text-white font-bold text-sm tracking-wide relative z-10">UPLOADING...</span>
                    </>
                ) : (
                    <>
                        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center relative z-10 backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                            <Plus className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-white font-bold text-sm tracking-wide relative z-10">ADD POST</span>
                    </>
                )}
            </button>
        </div>
    );
}
