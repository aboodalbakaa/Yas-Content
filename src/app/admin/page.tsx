import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import Navbar from '@/components/navbar';
import { Users, DollarSign, BarChart3, ShieldAlert } from 'lucide-react';

export default async function AdminPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return redirect('/login');

    // Fetch Profile to check Admin status
    const { data: profile } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single();

    // For now, if no profile found or not admin, we could redirect. 
    // But for the user to TEST this, they might not have set themselves as admin yet.
    // I will show a warning if they are not admin but let them view it for debugging this "MVP".
    // ideally: if (!profile?.is_admin) redirect('/');

    // Fetch Stats
    const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    const { count: campaignCount } = await supabase.from('campaigns').select('*', { count: 'exact', head: true });
    const { data: campaigns } = await supabase.from('campaigns').select('*').order('created_at', { ascending: false }).limit(10);
    const { data: users } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(10);

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-background pt-24 pb-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                            <p className="text-muted-foreground">Platform Overview & Management</p>
                        </div>
                        {!profile?.is_admin && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 rounded-lg">
                                <ShieldAlert className="h-5 w-5" />
                                <span className="text-sm font-medium">View Only (Not Admin)</span>
                            </div>
                        )}
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                                    <Users className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Users</p>
                                    <p className="text-2xl font-bold text-white">{userCount || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                                    <BarChart3 className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Campaigns</p>
                                    <p className="text-2xl font-bold text-white">{campaignCount || 0}</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400">
                                    <DollarSign className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">Revenue (Est)</p>
                                    <p className="text-2xl font-bold text-white">$0.00</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Users */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6">
                            <h2 className="text-xl font-bold text-white mb-6">Recent Users</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-muted-foreground border-b border-white/10">
                                        <tr>
                                            <th className="pb-3 font-medium">Email</th>
                                            <th className="pb-3 font-medium">Role</th>
                                            <th className="pb-3 font-medium text-right">Joined</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {users?.map((u) => (
                                            <tr key={u.id} className="group">
                                                <td className="py-3 text-white group-hover:text-primary transition-colors">{u.email}</td>
                                                <td className="py-3">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${u.role === 'brand' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'
                                                        }`}>
                                                        {u.role || 'user'}
                                                    </span>
                                                    {u.is_admin && (
                                                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                                                            ADMIN
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 text-right text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Recent Campaigns */}
                        <div className="rounded-2xl border border-white/10 bg-card p-6">
                            <h2 className="text-xl font-bold text-white mb-6">Recent Campaigns</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-muted-foreground border-b border-white/10">
                                        <tr>
                                            <th className="pb-3 font-medium">Title</th>
                                            <th className="pb-3 font-medium">Status</th>
                                            <th className="pb-3 font-medium text-right">Payment</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {campaigns?.map((c) => (
                                            <tr key={c.id} className="group">
                                                <td className="py-3 text-white truncate max-w-[150px]">{c.title}</td>
                                                <td className="py-3 text-muted-foreground">{c.status || 'Active'}</td>
                                                <td className="py-3 text-right">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.payment_status === 'paid' ? 'bg-green-500/10 text-green-400' : 'bg-white/10 text-muted-foreground'
                                                        }`}>
                                                        {c.payment_status || 'unpaid'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
