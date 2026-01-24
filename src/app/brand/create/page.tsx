'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import NavbarClient from '@/components/navbar-client';
import { ArrowLeft, Loader2, Sparkles, Upload } from 'lucide-react';
import Link from 'next/link';

export default function CreateCampaignPage() {
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(false);
    const [isGenerative, setIsGenerative] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requirements: '',
        budget: '',
        deadline: '',
        cover_image: '',
        brand_name: '',
        platform: 'Instagram',
        content_type: 'Video',
    });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        try {
            setUploading(true);
            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random()}-${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('campaigns')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('campaigns')
                .getPublicUrl(filePath);

            setFormData(prev => ({ ...prev, cover_image: publicUrl }));
        } catch (error: any) {
            alert('Error uploading image: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleRefineWithAI = async () => {
        if (!formData.description && !formData.title) {
            alert('Please enter a Title and a rough Description first!');
            return;
        }

        try {
            setIsGenerative(true);
            const response = await fetch('/api/ai/refine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: `Title: ${formData.title}. Description: ${formData.description}.`,
                    type: formData.content_type
                }),
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setFormData(prev => ({
                ...prev,
                description: data.description || prev.description,
                requirements: data.requirements || prev.requirements
            }));

        } catch (error: any) {
            alert('AI refinement failed: ' + error.message);
        } finally {
            setIsGenerative(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            router.push('/login');
            return;
        }

        const { error } = await supabase.from('campaigns').insert({
            ...formData,
            user_id: user.id,
            status: 'open',
            brand_name: formData.brand_name || 'My Brand',
        }).select(); // Added .select() to get the inserted data

        if (error) {
            alert('Error: ' + error.message);
        } else {
            // Assuming data is an array of inserted objects, and we need the ID of the first one
            router.push(`/checkout/${data[0].id}`); // Redirect to payment
        }
        setLoading(false);
    };

    return (
        <>
            <NavbarClient user={null} role="brand" />

            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <Link href="/brand/dashboard" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>

                    <div className="rounded-2xl border border-white/10 bg-card p-8 shadow-xl">
                        <h1 className="text-2xl font-bold text-white mb-6">Post a New Campaign</h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Brand Name & Title */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Display Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        placeholder="GlowCo"
                                        value={formData.brand_name}
                                        onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Campaign Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        placeholder="Summer Skincare UGC"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Platform & Type Selectors */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Platform</label>
                                    <select
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                                        value={formData.platform}
                                        onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                                    >
                                        <option>Instagram</option>
                                        <option>TikTok</option>
                                        <option>YouTube</option>
                                        <option>UGC</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Content Type</label>
                                    <select
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                                        value={formData.content_type}
                                        onChange={(e) => setFormData({ ...formData, content_type: e.target.value })}
                                    >
                                        <option>Video</option>
                                        <option>Photo</option>
                                        <option>Story</option>
                                        <option>Reel</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>

                            {/* Description with AI Button */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-medium text-muted-foreground">Description</label>
                                    <button
                                        type="button"
                                        onClick={handleRefineWithAI}
                                        disabled={isGenerative}
                                        className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
                                    >
                                        {isGenerative ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                                        {isGenerative ? 'Refining...' : 'Refine with AI'}
                                    </button>
                                </div>
                                <textarea
                                    required
                                    rows={4}
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Describe what you need roughly..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            {/* Requirements */}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Deliverables & Requirements</label>
                                <textarea
                                    rows={3}
                                    className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="- 1 Video (15s)&#10;- 2 Photos&#10;- Must include product link"
                                    value={formData.requirements}
                                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                                />
                            </div>

                            {/* Budget & Deadline */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Budget</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        placeholder="$500"
                                        value={formData.budget}
                                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-muted-foreground mb-2">Deadline</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-2">Cover Image (Optional)</label>
                                <div className="border border-dashed border-white/20 rounded-xl bg-white/5 p-6 hover:bg-white/10 transition-colors text-center cursor-pointer relative">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        disabled={uploading}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                    />
                                    {loading ? (
                                        <div className="flex flex-col items-center">
                                            <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                                            <span className="text-sm text-muted-foreground">Uploading...</span>
                                        </div>
                                    ) : formData.cover_image ? (
                                        <div className="relative aspect-video w-full max-w-sm mx-auto overflow-hidden rounded-lg">
                                            <img src={formData.cover_image} alt="Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                <p className="text-white text-sm font-medium">Click to change</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                            <p className="text-sm font-medium text-white">Click or drag image here</p>
                                            <p className="text-xs text-muted-foreground mt-1">Supports JPG, PNG</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || uploading}
                                className="w-full rounded-xl bg-primary py-4 text-sm font-bold text-white shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Posting...' : 'Post Campaign'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </>
    );
}
