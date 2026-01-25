'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';
import { Plus, Loader2, Image as ImageIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function QuickUpload({ userId, onUploadComplete }: { userId: string, onUploadComplete?: () => void }) {
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [description, setDescription] = useState('');
    const supabase = createClient();
    const router = useRouter();

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleCancel = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setDescription('');
    };

    const handleUpload = async () => {
        if (!selectedFile) return;

        try {
            setUploading(true);
            const fileExt = selectedFile.name.split('.').pop();
            const fileName = `${userId}/portfolio/${Date.now()}.${fileExt}`;

            // 1. Upload File
            const { error: uploadError } = await supabase.storage
                .from('campaigns')
                .upload(fileName, selectedFile);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('campaigns')
                .getPublicUrl(fileName);

            // 2. Insert into Posts table
            const { error: insertError } = await supabase
                .from('posts')
                .insert({
                    user_id: userId,
                    type: selectedFile.type.startsWith('video') ? 'video' : 'image',
                    url: publicUrl,
                    thumbnail: publicUrl,
                    description: description
                });

            if (insertError) throw insertError;

            // 3. Reset & Refresh
            handleCancel();
            if (onUploadComplete) onUploadComplete();
            router.refresh();

        } catch (error: any) {
            alert('Upload failed: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <div className="relative inline-block">
                <input
                    type="file"
                    accept="image/*,video/*"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                    onChange={handleFileSelect}
                    disabled={uploading}
                    value="" // Always allow re-selecting same file
                />
                <button
                    className={`group relative flex items-center gap-3 pl-4 pr-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transition-all duration-300 hover:scale-105 border border-white/20 overflow-hidden ${uploading ? 'opacity-70 cursor-wait' : ''}`}
                >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 blur-xl"></div>
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center relative z-10 backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                        <Plus className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-bold text-sm tracking-wide relative z-10">ADD POST</span>
                </button>
            </div>

            {/* Upload Modal */}
            {selectedFile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-[#0C0C0C] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-6">
                        <h3 className="text-xl font-bold text-white">New Post</h3>

                        {/* Preview */}
                        <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black/50 border border-white/5">
                            {selectedFile.type.startsWith('video') ? (
                                <video src={previewUrl!} className="w-full h-full object-contain" controls />
                            ) : (
                                <img src={previewUrl!} className="w-full h-full object-contain" alt="Preview" />
                            )}
                        </div>

                        {/* Description Input */}
                        <div>
                            <label className="block text-sm font-medium text-muted-foreground mb-2">Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-muted-foreground focus:outline-none focus:border-primary min-h-[100px]"
                                placeholder="Write a caption..."
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancel}
                                disabled={uploading}
                                className="px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="flex items-center gap-2 px-6 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {uploading ? 'Posting...' : 'Share Post'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
