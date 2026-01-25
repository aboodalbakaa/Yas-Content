'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { User, Briefcase } from 'lucide-react';

export default function SignupPage() {
    const router = useRouter();
    const supabase = createClient();

    const [role, setRole] = useState<'creator' | 'brand'>('creator');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [success, setSuccess] = useState(false);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    role: role,
                },
            },
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            // Check if email confirmation is required (session is null)
            if (data.user && !data.session) {
                setSuccess(true);
            } else {
                // Auto-confirmed or no confirmation required
                router.push('/');
                router.refresh();
            }
        }
    };

    if (success) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
                <div className="w-full max-w-md text-center space-y-6 rounded-2xl border border-white/10 bg-card p-8 shadow-xl">
                    <div className="mx-auto w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center">
                        <Briefcase className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Check your email</h2>
                    <p className="text-muted-foreground">
                        We've sent a confirmation link to <strong>{email}</strong>.
                        Please check your inbox to activate your account.
                    </p>
                    <div className="pt-4">
                        <Link href="/login" className="text-primary hover:underline font-medium">
                            Back to Sign In
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
            <div className="w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-card p-8 shadow-xl">
                <div className="text-center">
                    <Link href="/" className="text-2xl font-bold text-primary">Yas Content</Link>
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">Create an account</h2>
                    <p className="mt-2 text-sm text-muted-foreground">Join the future of UGC marketing</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSignup}>
                    {error && (
                        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
                            {error}
                        </div>
                    )}

                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => setRole('creator')}
                            className={`flex flex-col items-center justify-center rounded-xl border p-4 transition-all ${role === 'creator'
                                ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                                : 'border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10'
                                }`}
                        >
                            <User className="mb-2 h-6 w-6" />
                            <span className="text-sm font-medium">I'm a Creator</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('brand')}
                            className={`flex flex-col items-center justify-center rounded-xl border p-4 transition-all ${role === 'brand'
                                ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary'
                                : 'border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10'
                                }`}
                        >
                            <Briefcase className="mb-2 h-6 w-6" />
                            <span className="text-sm font-medium">I'm a Brand</span>
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="full-name" className="block text-sm font-medium text-muted-foreground">Full Name</label>
                            <input
                                id="full-name"
                                type="text"
                                required
                                className="mt-1 block w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-muted-foreground">Email address</label>
                            <input
                                id="email"
                                type="email"
                                required
                                className="mt-1 block w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-muted-foreground">Password</label>
                            <input
                                id="password"
                                type="password"
                                required
                                className="mt-1 block w-full rounded-lg border border-input bg-background/50 px-3 py-2 text-white placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative flex w-full justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? 'Creating account...' : 'Create account'}
                        </button>
                    </div>
                </form>

                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-primary hover:text-primary/80">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
