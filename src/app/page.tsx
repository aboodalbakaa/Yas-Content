import Link from 'next/link';
import Navbar from "@/components/navbar";
import { createClient } from "@/utils/supabase/server";
import { ArrowRight } from "lucide-react";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let role = null;
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    role = profile?.role;
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col pt-16">
        <section className="relative flex flex-col items-center justify-center overflow-hidden py-24 lg:py-48">
          <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
            <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
          </div>

          <div className="flex max-w-4xl flex-col items-center gap-6 px-4 text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary backdrop-blur-xl">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
              Platform Beta Live
            </div>

            <h1 className="text-5xl font-bold tracking-tight sm:text-7xl bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
              The Future of <span className="text-primary">UGC</span> Marketing
            </h1>

            <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Connect with top-tier creators and launch high-performance campaigns in minutes.
              The all-in-one platform for authentic brand storytelling.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              {!user ? (
                <>
                  <Link href="/signup?role=brand" className="rounded-full bg-primary px-8 py-3 text-lg font-medium text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 text-center flex items-center justify-center gap-2">
                    Hire Creators <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link href="/signup?role=creator" className="rounded-full border border-white/10 bg-white/5 px-8 py-3 text-lg font-medium text-white hover:bg-white/10 transition-all backdrop-blur-sm text-center">
                    Join as Creator
                  </Link>
                </>
              ) : role === 'brand' ? (
                <Link href="/brand/dashboard" className="rounded-full bg-primary px-8 py-3 text-lg font-medium text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 text-center flex items-center justify-center gap-2">
                  Go to Dashboard <ArrowRight className="w-5 h-5" />
                </Link>
              ) : (
                <Link href={`/creators/${user.id}`} className="rounded-full bg-primary px-8 py-3 text-lg font-medium text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 text-center flex items-center justify-center gap-2">
                  My Profile <ArrowRight className="w-5 h-5" />
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
