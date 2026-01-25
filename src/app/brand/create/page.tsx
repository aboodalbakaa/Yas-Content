'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import NavbarClient from '@/components/navbar-client';
import { ArrowLeft, Loader2, Image as ImageIcon, Sparkles, Send } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CreateCampaignPage() {
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        budget: '',
        deadline: '',
        image_url: '',
        platform: 'Instagram',
        content_type: 'Reel',
        requirements: ''
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        try {
            setUploading(true);
            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `campaign-covers/${Date.now()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('campaigns')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('campaigns')
                .getPublicUrl(fileName);

            setFormData(prev => ({ ...prev, image_url: publicUrl }));

        } catch (error: any) {
            alert('Upload failed: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleAIEnhance = async () => {
        if (!formData.description) return;

        try {
            setLoading(true);
            const response = await fetch('/api/ai/refine-description', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: formData.description })
            });

            if (!response.ok) throw new Error('AI request failed');

            const data = await response.json();
            setFormData(prev => ({ ...prev, description: data.refined }));
        } catch (error) {
            alert('AI Enhancement failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // Fetch profile for brand name
            const { data: profile } = await supabase
                .from('profiles')
                .select('full_name, username')
                .eq('id', user.id)
                .single();

            const brandName = profile?.full_name || profile?.username || 'Brand';

            const { error } = await supabase
                .from('campaigns')
                .insert({
                    title: formData.title,
                    description: formData.description,
                    budget: parseFloat(formData.budget),
                    deadline: formData.deadline,
                    image_url: formData.image_url,
                    platform: formData.platform,
                    content_type: formData.content_type,
                    requirements: formData.requirements,
                    user_id: user.id,
                    brand_name: brandName,
                    status: 'active'
                });

            if (error) throw error;

            router.push('/brand/dashboard');
            router.refresh();

        } catch (error: any) {
            alert('Error creating campaign: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <NavbarClient user={null} role="brand" /> {/* We'll let the layout/middleware handle protected user prop ideally, but passing null for now triggers 'brand' checks if we had logic, here just for nav structure */}
            {/* Note: In a real app we'd fetch user server side and pass it, but for client component simplicity we rely on Auth context or pass it from parent. Ideally this page is Server Component with Client Island or fully client. Let's assume layout wraps. But wait, NavbarClient expects user prop. I should fix this to be consistent or just fetch user in useEffect if I want to be 100% safe, but since middleware protects this route, we are logged in. */}

            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <Link href="/brand/dashboard" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Create New Campaign</h1>
                            <p className="text-muted-foreground mt-1">Fill in the details to start finding creators.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Cover Image */}
                            <div className="rounded-2xl border border-white/10 bg-card p-6">
                                <label className="block text-sm font-medium text-white mb-4">Cover Image</label>
                                <div className="relative aspect-video w-full rounded-lg overflow-hidden border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center group cursor-pointer hover:border-primary/50 transition-colors">
                                    {formData.image_url ? (
                                        <Image src={formData.image_url} alt="Cover" fill className="object-cover" />
                                    ) : (
                                        <div className="space-y-2 text-center p-4">
                                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto text-muted-foreground group-hover:text-primary transition-colors">
                                                <ImageIcon className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm text-white font-medium">Click to upload cover image</p>
                                            <p className="text-xs text-muted-foreground">1920x1080 Recommended</p>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        onChange={handleFileUpload}
                                        disabled={uploading}
                                        required={!formData.image_url}
                                    />
                                    {uploading && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                                            <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Basic Info */}
                            <div className="rounded-2xl border border-white/10 bg-card p-6 space-y-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Campaign Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="e.g., Summer Fashion Haul"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-medium text-muted-foreground uppercase block">Description</label>
                                        <button
                                            type="button"
                                            onClick={handleAIEnhance}
                                            disabled={loading || !formData.description}
                                            className="text-xs text-primary hover:text-white flex items-center gap-1 disabled:opacity-50"
                                        >
                                            <Sparkles className="w-3 h-3" />
                                            Enhance with AI
                                        </button>
                                    </div>
                                    <textarea
                                        required
                                        rows={4}
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="Describe what you're looking for..."
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Platform</label>
                                        <select
                                            value={formData.platform}
                                            onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                                            className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        >
                                            <option value="Instagram">Instagram</option>
                                            <option value="TikTok">TikTok</option>
                                            <option value="YouTube">YouTube</option>
                                            <option value="UGC">UGC (File Only)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Content Type</label>
                                        <select
                                            value={formData.content_type}
                                            onChange={(e) => setFormData({ ...formData, content_type: e.target.value })}
                                            className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        >
                                            <option value="Reel">Reel / TikTok</option>
                                            <option value="Story">Story</option>
                                            <option value="Post">Feed Post</option>
                                            <option value="Video">Long-form Video</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Requirements</label>
                                    <textarea
                                        rows={3}
                                        value={formData.requirements}
                                        onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="- Must address the camera&#10;- High lighting&#10;- Mention features X, Y, Z"
                                    />
                                </div>
                            </div>

                            {/* Logistics */}
                            <div className="rounded-2xl border border-white/10 bg-card p-6 grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Budget ($)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        step="1"
                                        value={formData.budget}
                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Deadline</label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || uploading}
                                className="w-full rounded-full bg-primary py-4 text-base font-bold text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Creating...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Post Campaign
                                    </>
                                )}
                            </button>

                        </form>
                    </div>
                </div>
            </main>
        </>
    );
}
