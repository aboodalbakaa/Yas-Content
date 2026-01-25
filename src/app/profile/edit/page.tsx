'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import NavbarClient from '@/components/navbar-client';
import { ArrowLeft, Loader2, Camera, Plus, Trash2, Instagram, Globe, Video } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function EditProfilePage() {
    const router = useRouter();
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [user, setUser] = useState<any>(null);

    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        website: '',
        bio: '',
        avatar_url: '',
        instagram: '',
        tiktok: '',
        youtube: '',
    });

    const [portfolio, setPortfolio] = useState<any[]>([]);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }
            setUser(user);

            const { data: profile, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) throw error;

            if (profile) {
                setFormData({
                    full_name: profile.full_name || '',
                    username: profile.username || '',
                    website: profile.website || '',
                    bio: profile.bio || '',
                    avatar_url: profile.avatar_url || '',
                    instagram: profile.social_links?.instagram || '',
                    tiktok: profile.social_links?.tiktok || '',
                    youtube: profile.social_links?.youtube || '',
                });
                setPortfolio(profile.portfolio_items || []);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'portfolio') => {
        if (!e.target.files || e.target.files.length === 0) return;
        if (!user) return;

        try {
            setUploading(true);
            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}/${type}/${Date.now()}.${fileExt}`;

            // Reusing 'campaigns' bucket for now as it has public access setup
            const { error: uploadError } = await supabase.storage
                .from('campaigns')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('campaigns')
                .getPublicUrl(fileName);

            if (type === 'avatar') {
                setFormData(prev => ({ ...prev, avatar_url: publicUrl }));
            } else {
                setPortfolio(prev => [...prev, { type: 'image', url: publicUrl, thumbnail: publicUrl }]);
            }

        } catch (error: any) {
            alert('Upload failed: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const removePortfolioItem = (index: number) => {
        setPortfolio(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const socials = {
                instagram: formData.instagram,
                tiktok: formData.tiktok,
                youtube: formData.youtube
            };

            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: formData.full_name,
                    username: formData.username,
                    website: formData.website,
                    bio: formData.bio,
                    avatar_url: formData.avatar_url,
                    social_links: socials,
                    portfolio_items: portfolio,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', user.id);

            if (error) throw error;

            router.push(`/creators/${user.id}`);
            router.refresh();

        } catch (error: any) {
            alert('Error saving profile: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <>
            <NavbarClient user={user} role="creator" />

            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-2xl px-4">
                    <Link href={`/creators/${user?.id}`} className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-white">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Profile
                    </Link>

                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h1 className="text-3xl font-bold text-white">Edit Profile</h1>
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/settings"
                                    className="rounded-full border border-white/10 bg-white/5 px-6 py-2 text-sm font-bold text-white hover:bg-white/10 transition-all"
                                >
                                    Account Settings
                                </Link>
                                <button
                                    onClick={handleSubmit}
                                    disabled={saving || uploading}
                                    className="rounded-full bg-primary px-6 py-2 text-sm font-bold text-white hover:bg-primary/90 transition-all disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </div>

                        {/* Avatar Section */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6">
                            <div className="flex items-center gap-6">
                                <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-white/10 bg-white/5 group">
                                    {formData.avatar_url ? (
                                        <Image src={formData.avatar_url} alt="Avatar" fill className="object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                            <Camera className="w-8 h-8" />
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <span className="text-xs text-white font-medium">Change</span>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        onChange={(e) => handleFileUpload(e, 'avatar')}
                                        disabled={uploading}
                                    />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-white font-medium">Profile Photo</h3>
                                    <p className="text-sm text-muted-foreground">Recommended: Square JPG or PNG, at least 400x400.</p>
                                </div>
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-white mb-4">Basic Info</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="Jane Doe"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Username</label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                        placeholder="janedoe"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">Bio</label>
                                <textarea
                                    rows={4}
                                    value={formData.bio}
                                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full bg-background/50 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"
                                    placeholder="Tell brands about your style and niche..."
                                />
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-white mb-4">Social Links</h3>

                            <div className="relative">
                                <Instagram className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={formData.instagram}
                                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                                    className="w-full bg-background/50 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-white focus:border-primary focus:outline-none"
                                    placeholder="Instagram Username (no @)"
                                />
                            </div>
                            <div className="relative">
                                <Video className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={formData.tiktok}
                                    onChange={(e) => setFormData({ ...formData, tiktok: e.target.value })}
                                    className="w-full bg-background/50 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-white focus:border-primary focus:outline-none"
                                    placeholder="TikTok Username"
                                />
                            </div>
                            <div className="relative">
                                <Globe className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={formData.website}
                                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                    className="w-full bg-background/50 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-white focus:border-primary focus:outline-none"
                                    placeholder="Personal Website URL"
                                />
                            </div>
                        </div>

                        {/* Portfolio */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-white">Portfolio Content</h3>
                                <div className="relative">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                                        onChange={(e) => handleFileUpload(e, 'portfolio')}
                                        disabled={uploading}
                                    />
                                    <button className="flex items-center gap-2 text-primary hover:text-white transition-colors text-sm font-medium">
                                        <Plus className="w-4 h-4" /> Add Item
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {portfolio.map((item, i) => (
                                    <div key={i} className="aspect-square relative group rounded-lg overflow-hidden bg-white/5 border border-white/10">
                                        <Image src={item.url} alt="Portfolio Item" fill className="object-cover" />
                                        <button
                                            onClick={() => removePortfolioItem(i)}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500/80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                                {portfolio.length === 0 && (
                                    <div className="col-span-3 py-8 text-center text-muted-foreground text-sm border border-dashed border-white/10 rounded-lg">
                                        No items yet. Upload your best shots!
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </>
    );
}
